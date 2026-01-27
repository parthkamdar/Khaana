import { RecipeDetail } from '@/features/recipes'

interface Props {
    params: Promise<{ id: string }>
}

export default async function RecipeDetailPage({ params }: Props) {
    const { id } = await params
    return <RecipeDetail id={id} />
}
