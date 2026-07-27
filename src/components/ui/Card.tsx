interface CardProps {
  className?: string
  children: React.ReactNode
}

export function Card({ className = '', children }: CardProps) {
  return (
    <div
      className={`rounded-card bg-card p-5 shadow-card ring-1 ring-black/[0.04] ${className}`}
    >
      {children}
    </div>
  )
}
