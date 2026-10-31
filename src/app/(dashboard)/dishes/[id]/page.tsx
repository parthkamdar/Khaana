import { DishDetail } from '@/features/dishes'

interface Props {
  params: Promise<{ id: string }>
}

export default async function DishDetailPage({ params }: Props) {
  const { id } = await params
  return <DishDetail id={id} />
}
