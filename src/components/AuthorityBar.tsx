const credentials = [
  {
    title: "Patente AR y EE. UU.",
    note: "INPI N.º 97773",
    icon: (
      <>
        <path d="M10 4h23l6 6v15M33 4v7h6M21 37H9V4h2M15 13h10M15 19h13M15 25h6" />
        <circle cx="32" cy="30" r="7" />
        <path d="m27 35-2 9 6-3 5 3 1-9M29 30l2 2 4-4" />
      </>
    ),
  },
  {
    title: "Compatibilidad total",
    note: "Todas las sembradoras",
    icon: (
      <>
        <path d="M4 28h4l4-11h8l2 11m-9-11V8h12l4 13m-5-12h4M5 32v-4h15m8-8h14v6h-6m2 1v9h5M16 34h5" />
        <circle cx="11" cy="34" r="5" />
        <circle cx="29" cy="31" r="9" />
        <circle cx="29" cy="31" r="3" />
      </>
    ),
  },
  {
    title: "Equipo de fábrica",
    note: "Sembradoras Tedeschi",
    icon: <path d="M4 40V21l12-7v8l12-8v8l7-4 1-12h5l3 34H4ZM10 29h4m5 0h4m5 0h4M10 34h4m5 0h4m5 0h4" />,
  },
  {
    title: "Cobertura nacional",
    note: "Red de concesionarios",
    icon: (
      <>
        <path d="M5 16V9h23v25H17m-10 0H4v-6m24-12h9l7 10v8h-4m-10 0h-2m4-14v6h11M2 20h13M4 25h7" />
        <circle cx="12" cy="35" r="5" />
        <circle cx="35" cy="35" r="5" />
      </>
    ),
  },
];

export default function AuthorityBar() {
  return (
    <section aria-label="Credenciales de Charrúa" className="proof">
      <div className="wrap proof-list">
        {credentials.map(({ icon, title, note }) => (
          <div key={title}>
            <svg
              viewBox="0 0 48 48"
              width="45"
              height="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {icon}
            </svg>
            <div>
              <h2>{title}</h2>
              <p>{note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
