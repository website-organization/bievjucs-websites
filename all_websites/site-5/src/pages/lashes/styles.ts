import gallery from "./gallery-styles";
import responsive from "./responsive-styles";

const layout = `
.lashes-page {
  max-width: 1200px;
  margin: auto;
  padding: 0 40px;
}
.lashes-page:focus {
  outline: none;
}
.lashes-page h1 {
  margin: 18px 0 24px;
}
.lashes-page h2 {
  margin: 0 0 28px;
}
.lashes-page h3 {
  margin: 36px 0 20px;
  font-size: 28px;
}
.lashes-split {
  display: grid;
  grid-template-columns: 5fr 7fr;
  gap: 48px;
  align-items: center;
}
.lashes-hero {
  padding: 72px 0 48px;
}
.lashes-eyebrow {
  color: #702b60;
  font-size: 15px;
  letter-spacing: .06em;
  font-weight: 650;
}
.lashes-lead {
  font-size: 21px;
  line-height: 1.6;
}
.lashes-page figure {
  margin: 0;
  min-width: 0;
}
.lashes-page img {
  display: block;
  width: 100%;
  height: auto;
}
.lashes-hero img {
  border-radius: 120px 4px 4px 4px;
}
.lashes-page figcaption {
  font-size: 15px;
  color: #554653;
  margin-top: 12px;
}
.lashes-local-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 32px;
  border-block: 1px solid #d9cbd6;
  padding: 12px 0;
}
.lashes-local-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.lashes-section {
  padding-top: 88px;
  scroll-margin-top: 24px;
}
.lashes-reading {
  max-width: 740px;
  margin: auto;
}
.lashes-price-section {
  margin-top: 88px;
  padding: 48px 40px;
  background: #f2e8ef;
}
.lashes-prices {
  max-width: 760px;
  margin: auto;
}
.lashes-prices dl {
  margin: 0;
}
.lashes-price-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  padding: 22px 0;
  border-top: 1px solid #d9cbd6;
}
.lashes-price-row dd {
  margin: 0;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.lashes-price-row h3 {
  margin: 0;
  font-size: 24px;
}
.lashes-price-row p {
  margin: 0;
}
.lashes-notice {
  border-left: 3px solid #702b60;
  padding: 16px 20px;
  background: #f2e8ef;
  margin: 24px 0;
}
`;
export default layout + gallery + responsive;
