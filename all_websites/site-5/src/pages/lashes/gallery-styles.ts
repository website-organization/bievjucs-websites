const gallery = `
.lashes-gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 28px;
}
.lashes-gallery button {
  padding: 0;
  background: transparent;
  color: #702b60;
  border: 1px solid #d9cbd6;
  text-align: left;
}
.lashes-gallery button:hover {
  background: #f2e8ef;
}
.lashes-gallery img {
  aspect-ratio: 1.1;
  object-fit: contain;
  background: #f2e8ef;
}
.lashes-gallery span {
  display: block;
  padding: 16px 20px;
  text-decoration: underline;
}
.lashes-request {
  padding-bottom: 8px;
}
.lashes-lightbox {
  width: min(1050px, calc(100% - 32px));
  max-height: 95vh;
  border: 0;
  padding: 24px;
  background: #faf7f2;
  color: #29232b;
}
.lashes-lightbox::backdrop {
  background: #211426e8;
}
.lashes-lightbox figure {
  margin: 16px 0 0;
  touch-action: pan-y;
}
.lashes-lightbox img {
  width: 100%;
  height: 62vh;
  object-fit: contain;
  background: #f2e8ef;
}
.lashes-lightbox figcaption {
  font-size: 15px;
  margin-top: 8px;
}
.lashes-lightbox-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.lashes-lightbox-tools p {
  margin: 0;
}
.lashes-lightbox-tools button:focus-visible {
  outline-offset: 2px;
}
.lashes-image-status {
  min-height: 24px;
  font-size: 15px;
  margin: 8px 0;
}
`;
export default gallery;
