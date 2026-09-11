import { DishForm } from '@/features/dishes'

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditDishPage({ params }: Props) {
  const { id } = await params
  return <DishForm dishId={id} />
}
