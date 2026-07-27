export function PageSpinner() {
  return (
    <div className="flex h-full min-h-[50vh] items-center justify-center">
      <div className="size-8 animate-spin rounded-full border-[3px] border-accent-tint border-t-accent" />
    </div>
  )
}
