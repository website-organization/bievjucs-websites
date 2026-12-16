export default function PageStyles() {
  return (
    <style>{`
    .about-page { max-width: 1120px; margin: auto; padding: 64px 32px 88px; color: #29232b; }
    .about-page section + section { margin-top: 88px; }
    .about-page h1, .about-page h2 { font-family: Georgia, serif; font-weight: 600; color: #321b3b; }
    .about-page h1 { font-size: clamp(40px, 5vw, 64px); line-height: 1.08; margin: 20px 0 24px; }
    .about-page h2 { font-size: clamp(30px, 3.5vw, 42px); line-height: 1.2; margin: 12px 0 28px; }
    .about-page h3 { font-size: 20px; line-height: 1.4; margin: 0 0 16px; }
    .about-page p { margin: 0 0 20px; }
    .about-page .about-eyebrow { color: #702b60; font-size: 15px; font-weight: 650; letter-spacing: .06em; }
    .about-page .about-lead { font-size: 23px; line-height: 1.5; color: #702b60; }
    .about-intro { display: grid; grid-template-columns: 1.05fr 1fr; gap: 56px; align-items: start; }
    .about-portrait { margin: 0; }
    .about-portrait img { display: block; width: 100%; height: auto; border-radius: 120px 8px 8px 8px; }
    .about-portrait figcaption { font-size: 15px; margin-top: 16px; }
    .about-history { display: grid; grid-template-columns: 1fr 1.35fr; gap: 64px; }
    .about-timeline { list-style: none; margin: 0; padding: 0; border-top: 1px solid #d9cbd6; }
    .about-timeline li { display: grid; grid-template-columns: 72px 1fr; gap: 16px; padding: 16px 0; }
    .about-timeline li { border-bottom: 1px solid #d9cbd6; }
    .about-timeline strong { color: #702b60; font-variant-numeric: tabular-nums; }
    .about-benefits { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
    .about-benefits article { padding: 28px; background: #f2e8ef; border-top: 3px solid #d65a9c; }
    .about-benefits p { margin: 0; }
    .about-personal { max-width: 740px; margin: 40px auto 0; }
    .about-tax-note { border-left: 3px solid #702b60; padding-left: 20px; font-size: 16px; }
    .about-page blockquote { margin: 0; font: 30px/1.4 Georgia, serif; color: #702b60; }
    .about-certificates { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; margin-top: 32px; }
    .about-certificates button { background: white; color: #321b3b; padding: 16px; border: 1px solid #d9cbd6; }
    .about-certificates img { width: 100%; height: 245px; object-fit: contain; display: block; margin-bottom: 16px; }
    .about-certificates button:hover { background: #f2e8ef; }
    .about-certificates span { font-size: 15px; text-decoration: underline; }
    .certificate-dialog { max-width: 96vw; width: 1040px; max-height: 95dvh; padding: 20px; background: #faf7f2; }
    .certificate-dialog { color: #29232b; border: 1px solid #d9cbd6; }
    .certificate-dialog::backdrop { background: #211325e6; }
    .certificate-toolbar { display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
    .certificate-image { min-height: 220px; text-align: center; margin: 16px 0; }
    .certificate-image img { display: block; max-width: 100%; max-height: 68dvh; height: auto; margin: auto; }
    .certificate-dialog > p { text-align: center; margin: 12px 0 0; }
    .about-facebook { display: grid; grid-template-columns: 1.4fr 1fr; gap: 40px; border-top: 1px solid #d9cbd6; }
    .about-facebook { padding-top: 40px; }
    .facebook-frame { align-self: center; max-width: 100%; }
    .facebook-frame iframe { border: 0; max-width: 100%; }
    .facebook-frame p { font-size: 15px; margin-top: 16px; }
    @media (max-width: 767px) {
      .about-page { padding: 40px 20px 56px; }
      .about-page section + section { margin-top: 56px; }
      .about-intro, .about-history, .about-facebook { grid-template-columns: 1fr; gap: 32px; }
      .about-benefits { grid-template-columns: 1fr; }
      .about-portrait { max-width: 500px; }
      .about-certificates { grid-template-columns: repeat(2, 1fr); gap: 16px; }
      .about-certificates button { padding: 12px; }
      .about-certificates img { height: 190px; }
      .certificate-dialog { padding: 12px; }
      .certificate-toolbar { gap: 8px; }
    }
    @media (max-width: 479px) {
      .about-certificates { grid-template-columns: 1fr; }
      .about-certificates img { height: 280px; }
    }
  `}</style>
  );
}
