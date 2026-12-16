export const legalStyles = `
.legal-page {
  width: min(740px, calc(100% - 64px));
  margin: 0 auto;
  padding: 80px 0 96px;
  color: #29232b;
  font-family: system-ui, sans-serif;
  font-size: 18px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.legal-heading { margin-bottom: 48px; }
.legal-eyebrow {
  margin: 0 0 16px;
  color: #702b60;
  font-size: 15px;
  letter-spacing: .06em;
}
.legal-page h1, .legal-page h2, .legal-page h3 {
  color: #321b3b;
  font-family: Georgia, serif;
  font-weight: 600;
  line-height: 1.2;
}
.legal-page h1 { margin: 0 0 32px; font-size: 64px; }
.legal-page h2 { margin: 0 0 24px; font-size: 38px; }
.legal-page h3 { margin: 0 0 16px; font-size: 27px; }
.legal-page p { margin: 0 0 24px; }
.legal-page > section { margin-top: 80px; scroll-margin-top: 32px; }
.legal-page a { color: #702b60; text-underline-offset: 4px; }
.legal-page a:hover { text-decoration-thickness: 2px; }
.legal-page a:focus-visible { outline: 3px solid #702b60; outline-offset: 4px; }
.legal-overview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  padding: 24px 0;
  border-top: 1px solid #d9cbd6;
  border-bottom: 1px solid #d9cbd6;
}
.legal-overview a { display: inline-flex; align-items: center; min-height: 44px; }
.legal-page > .provider-details {
  margin-top: 0;
  padding: 32px;
  background: #f2e8ef;
  border-radius: 4px;
}
.provider-details address { display: grid; font-style: normal; gap: 4px; }
.provider-details dl { margin: 32px 0 0; }
.provider-details dl > div + div { margin-top: 24px; }
.provider-details dt { font-weight: 600; }
.provider-details dd { margin: 4px 0 0; }
.liability-part { margin-top: 40px; }
.legal-page .historical-copyright { color: #5b4b5a; font-size: 15px; }
.legal-privacy { margin-top: 64px !important; padding-top: 24px; border-top: 1px solid #d9cbd6; }
@media (max-width: 767px) {
  .legal-page { width: calc(100% - 40px); padding: 48px 0 64px; font-size: 17px; }
  .legal-page h1 { font-size: 42px; margin-bottom: 24px; }
  .legal-page h2 { font-size: 30px; }
  .legal-page h3 { font-size: 24px; }
  .legal-page > section { margin-top: 56px; }
  .legal-page > .provider-details { padding: 24px 20px; }
  .legal-overview { gap: 4px 20px; padding: 16px 0; }
}
`;
