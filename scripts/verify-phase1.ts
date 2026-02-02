
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'

// Load env vars manually
const envPath = path.resolve(__dirname, '../.env.local')
const envContent = fs.readFileSync(envPath, 'utf8')
const envConfig: Record<string, string> = {}

envContent.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/)
    if (match) {
        envConfig[match[1]] = match[2].trim()
    }
})

const supabaseUrl = envConfig['NEXT_PUBLIC_SUPABASE_URL']
const supabaseKey = envConfig['NEXT_PUBLIC_SUPABASE_ANON_KEY']

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase env vars')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function verifyPhase1() {
    console.log('Starting Phase 1 Verification...\n')

    // 1. Verify Columns Exist
    console.log('1. Verifying columns exist in recipes table...')
    const { data: recipes, error: columnsError } = await supabase
        .from('recipes')
        .select('id, name, protein_total, carbs_total, fats_total, fibre_total, calories')
        .limit(5)

    if (columnsError) {
        console.error('❌ Failed to select new columns:', columnsError.message)
    } else {
        console.log('✅ Columns exist. Sample data:')
        console.table(recipes)
    }

    // 2. Test Trigger Manually
    console.log('\n2. Testing Trigger (Auto-calculation)...')
    // a) Pick a recipe
    const { data: testRecipe } = await supabase
        .from('recipes')
        .select('id, name, protein_total, calories')
        .not('protein_total', 'is', null) // Ensure we get one that should have data
        .limit(1)
        .single()

    if (!testRecipe) {
        console.log('⚠️ Could not find a recipe to test.')
    } else {
        console.log(`Test Recipe: ${testRecipe.name} (ID: ${testRecipe.id})`)
        console.log(`Initial Macros: Protein=${testRecipe.protein_total}, Calories=${testRecipe.calories}`)

        // b) Find an ingredient (e.g., 'Chicken Breast' or just any)
        const { data: ingredient } = await supabase
            .from('ingredients')
            .select('id, name, protein_per_100g')
            .limit(1)
            .single()

        if (ingredient) {
            console.log(`Adding ingredient: ${ingredient.name} (Protein/100g: ${ingredient.protein_per_100g})`)

            // c) Add ingredient
            const { error: insertError } = await supabase
                .from('recipe_ingredients')
                .insert({
                    recipe_id: testRecipe.id,
                    ingredient_id: ingredient.id,
                    quantity_grams: 100
                })

            if (insertError) {
                console.error('❌ Failed to add ingredient:', insertError.message)
            } else {
                // Wait a moment for trigger (it's synchronous usually, but good to be safe?) 
                // Postgres triggers are transactional, so immediate select should work.

                // d) Verify macros updated
                const { data: updatedRecipe } = await supabase
                    .from('recipes')
                    .select('id, name, protein_total, calories')
                    .eq('id', testRecipe.id)
                    .single()

                console.log(`Updated Macros: Protein=${updatedRecipe?.protein_total}, Calories=${updatedRecipe?.calories}`)

                // Check if values increased
                const proteinDiff = (updatedRecipe?.protein_total || 0) - (testRecipe.protein_total || 0)
                if (proteinDiff > 0) {
                    console.log(`✅ Trigger OK: Protein increased by ${proteinDiff}`)
                } else {
                    console.error('❌ Trigger Failed: Macros did not increase.')
                }

                // Cleanup (Optional but good)
                console.log('Cleaning up test data...')
                await supabase
                    .from('recipe_ingredients')
                    .delete()
                    .match({ recipe_id: testRecipe.id, ingredient_id: ingredient.id, quantity_grams: 100 })
            }
        }
    }

    // 3. Check for Backfill Issues
    console.log('\n3. Checking for Backfill Issues (Recipes with ingredients but 0 calories)...')
    // We can't do the complex GROUP BY HAVING via Supabase Client easily without RPC.
    // But we can fetch recipes with ingredients and filter client side for small dataset (20 recipes).
    const { data: allRecipes } = await supabase
        .from('recipes')
        .select('id, name, calories, recipe_ingredients(id)')

    if (allRecipes) {
        const problematic = allRecipes.filter(r =>
            r.recipe_ingredients.length > 0 && (r.calories === 0 || r.calories === null)
        )

        if (problematic.length === 0) {
            console.log('✅ Backfill OK: No recipes with ingredients have 0 calories.')
        } else {
            console.error(`❌ Backfill Issues Found: ${problematic.length} recipes seem incorrectly calculated.`)
            console.table(problematic)
        }
    }

    // 4. Trigger Existence
    // Can't check information_schema via implementation-hidden API easily. 
    // We rely on the functional test above.
    console.log('\n4. Trigger Existence: Inferred from functional test above.')
}

verifyPhase1()
