import images from '../data/images.json';

export function imgAttrs(src, sizes = '100vw') {
  const data = images[src];
  if (!data) return { src };
  const attrs = { src, width: data.w, height: data.h };
  if (data.m) {
    attrs.srcset = `${data.m} ${data.mw}w, ${src} ${data.w}w`;
    attrs.sizes = sizes;
  }
  return attrs;
}
