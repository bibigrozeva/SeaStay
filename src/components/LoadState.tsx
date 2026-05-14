type LoadStateProps = {
  title: string;
  message?: string;
};

export const LoadingState = ({ title, message }: LoadStateProps) => (
  <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
    <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
    <h2 className="font-display text-2xl text-primary">{title}</h2>
    {message && <p className="mt-2 text-sm text-muted-foreground">{message}</p>}
  </div>
);

export const EmptyState = ({ title, message }: LoadStateProps) => (
  <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
    <span className="inline-block wave-divider mb-4" />
    <h2 className="font-display text-2xl text-primary">{title}</h2>
    {message && <p className="mt-2 text-sm text-muted-foreground">{message}</p>}
  </div>
);

export const ErrorState = ({ title, message }: LoadStateProps) => (
  <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center text-destructive">
    <h2 className="font-display text-2xl">{title}</h2>
    {message && <p className="mt-2 text-sm">{message}</p>}
  </div>
);
