export default function useItemId(): string | undefined {
  const route = useRoute()
  const id = route.params.id
  return typeof id === 'string' ? id : undefined
}
