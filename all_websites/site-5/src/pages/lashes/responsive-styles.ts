const responsive = `
@media (max-width: 1099px) {
  .lashes-page {
    padding: 0 24px;
  }
  .lashes-split {
    gap: 32px;
  }
}
@media (max-width: 767px) {
  .lashes-page {
    padding: 0 20px;
  }
  .lashes-split {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .lashes-hero {
    padding-top: 40px;
  }
  .lashes-page h1 {
    font-size: 42px;
  }
  .lashes-lead {
    font-size: 19px;
  }
  .lashes-section {
    padding-top: 56px;
  }
  .lashes-price-section {
    margin-top: 56px;
    padding: 32px 20px;
  }
  .lashes-price-row {
    gap: 12px;
    grid-template-columns: 1fr;
  }
  .lashes-price-row dd {
    font-size: 21px;
  }
  .lashes-local-nav {
    gap: 8px 24px;
  }
  .lashes-lightbox {
    padding: 16px;
  }
  .lashes-lightbox img {
    height: 52vh;
  }
  .lashes-lightbox-tools button {
    padding: 10px 12px;
    font-size: 16px;
  }
}
@media (max-width: 479px) {
  .lashes-gallery {
    grid-template-columns: 1fr;
  }
}
`;
export default responsive;
