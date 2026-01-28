import { ListDetail } from '@/features/lists'

interface Props {
    params: Promise<{ id: string }>
}

export default async function ListDetailPage({ params }: Props) {
    const { id } = await params
    return <ListDetail id={id} />
}
