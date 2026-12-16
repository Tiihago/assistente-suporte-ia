const isWebLink = (url) => /^https?:\/\//.test(url ?? '');

export function Sources({ sources }) {
  return (
    <section className="sources">
      <h3>De onde veio</h3>
      <ol>
        {sources.map((s) => (
          <li key={s.number} value={s.number}>
            {isWebLink(s.url) ? <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : <span>{s.title}</span>}
            {s.page && <span className="page"> página {s.page}</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
