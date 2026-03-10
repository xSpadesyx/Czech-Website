export function PagePlaceholder({
  description,
  bullets,
}: {
  description: string;
  bullets: string[];
}) {
  return (
    <section className="space-y-4">
      <p className="text-zinc-300">{description}</p>
      <ul className="list-disc space-y-2 pl-5 text-zinc-200">
        {bullets.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
