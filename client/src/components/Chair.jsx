/* One chair for each kind of interview round. Flat shapes, facing right. */
const shapes = {
  screening: { back: "#1b4dff", seat: "#1b4dff", draw: (c) => (<><path d="M28 22v58" stroke={c.back} strokeWidth="10" strokeLinecap="round" /><path d="M28 30h20M28 48h20" stroke={c.back} strokeWidth="7" strokeLinecap="round" /><path d="M28 82h52" stroke={c.seat} strokeWidth="12" strokeLinecap="round" /><path d="M30 90l-5 42M76 90l7 42" stroke="#16171d" strokeWidth="6" strokeLinecap="round" /></>) },
  technical: { back: "#16171d", seat: "#ff8f73", draw: (c) => (<><path d="M30 18c-7 20-6 38 2 56" stroke={c.back} strokeWidth="14" strokeLinecap="round" fill="none" /><rect x="28" y="74" width="62" height="17" rx="8.5" fill={c.seat} /><path d="M42 56h32" stroke={c.back} strokeWidth="6" strokeLinecap="round" /><path d="M59 91v24M34 130l25-15 25 15" stroke="#16171d" strokeWidth="6" strokeLinecap="round" fill="none" /><circle cx="34" cy="132" r="5" fill="#16171d" /><circle cx="84" cy="132" r="5" fill="#16171d" /></>) },
  behavioural: { back: "#ffb300", seat: "#ffcf52", draw: (c) => (<><path d="M20 34c0-14 10-20 24-20s20 8 20 20v56H20z" fill={c.back} /><rect x="16" y="76" width="84" height="38" rx="14" fill={c.seat} /><rect x="58" y="60" width="42" height="22" rx="11" fill={c.back} /><path d="M30 114v18M88 114v18" stroke="#16171d" strokeWidth="6" strokeLinecap="round" /></>) },
  design: { back: "#1f9d68", seat: "#1f9d68", draw: (c) => (<><path d="M34 26v26" stroke={c.back} strokeWidth="9" strokeLinecap="round" /><path d="M30 28h-4" stroke={c.back} strokeWidth="9" strokeLinecap="round" /><rect x="26" y="52" width="56" height="13" rx="6.5" fill={c.seat} /><path d="M36 66l-9 66M72 66l9 66M32 104h44" stroke="#16171d" strokeWidth="6" strokeLinecap="round" /></>) },
};

export default function Chair({ type = "screening", flip, className = "" }) {
  const shape = shapes[type] || shapes.screening;
  return <svg viewBox="0 0 112 140" fill="none" className={`${flip ? "-scale-x-100" : ""} ${className}`} aria-hidden="true">{shape.draw(shape)}</svg>;
}

/** Two chairs across a table, for the home page. */
export function InterviewScene({ className = "" }) {
  return (
    <svg viewBox="18 22 604 446" className={className} role="img" aria-label="Two chairs facing each other across a table">
      <rect x="196" y="28" width="248" height="190" rx="10" fill="#0f37d6" />
      <rect x="208" y="40" width="108" height="166" fill="#bfd0ff" /><rect x="324" y="40" width="108" height="166" fill="#bfd0ff" />
      <circle cx="384" cy="92" r="24" fill="#ffdf7e" />
      <path d="M208 206v-46c20-14 38-14 56 0s34 12 52 2v44zM324 206v-36c26-16 48-8 64 2s28 10 44 2v32z" fill="#86a4ff" />
      <path d="M0 462h640" stroke="#0f37d6" strokeWidth="6" />
      <g transform="translate(40 232) scale(1.64)" fill="none">{shapes.technical.draw({ back: "#16171d", seat: "#ff8f73" })}</g>
      <g transform="translate(600 232) scale(-1.64 1.64)" fill="none">{shapes.behavioural.draw({ back: "#ffc933", seat: "#ffdf7e" })}</g>
      <rect x="226" y="316" width="188" height="16" rx="8" fill="#ffffff" /><path d="M246 332l-14 128M394 332l14 128" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
      <path d="M262 316v-26h22v26z" fill="#bfd0ff" /><path d="M262 302h22v14h-22z" fill="#86a4ff" />
      <rect x="312" y="306" width="74" height="10" rx="3" fill="#ff8f73" /><rect x="318" y="298" width="62" height="8" rx="3" fill="#ffdf7e" />
      <g><path d="M118 110h120a18 18 0 0 1 18 18v42a18 18 0 0 1-18 18h-82l-24 22v-22h-14a18 18 0 0 1-18-18v-42a18 18 0 0 1 18-18z" fill="#ffffff" /><g stroke="#1b4dff" strokeWidth="7" strokeLinecap="round"><path d="M126 144v10M144 134v30M162 126v46M180 138v22M198 130v38M216 141v16M232 146v6" /></g></g>
      <g transform="translate(0 -6)"><path d="M530 96h-84a18 18 0 0 0-18 18v24a18 18 0 0 0 18 18h48l20 20v-20h16a18 18 0 0 0 18-18v-24a18 18 0 0 0-18-18z" fill="#16171d" /><path d="M448 118h80M448 134h52" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" /></g>
    </svg>
  );
}
