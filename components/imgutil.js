// Browser-side image prep: crops/resizes so uploads are small and square where needed.
export function prepImage(file, { max = 512, square = false, type = 'png', limit = 700000 } = {}) {
  return new Promise((resolve) => {
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return resolve({ err: 'Please choose a PNG or JPG image.' });
    const rd = new FileReader();
    rd.onerror = () => resolve({ err: 'Could not read this image.' });
    rd.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ err: 'Could not read this image.' });
      img.onload = () => {
        const side = Math.min(img.width, img.height), cv = document.createElement('canvas');
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (square) { sx = (img.width - side) / 2; sy = (img.height - side) / 2; sw = sh = side; }
        const sc = Math.min(1, max / Math.max(sw, sh));
        cv.width = Math.round(sw * sc); cv.height = Math.round(sh * sc);
        const ctx = cv.getContext('2d');
        if (type === 'jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height); }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
        let out = type === 'jpeg' ? cv.toDataURL('image/jpeg', 0.85) : cv.toDataURL('image/png');
        if (out.length > limit && type !== 'jpeg') out = cv.toDataURL('image/jpeg', 0.85);
        if (out.length > limit) return resolve({ err: 'Image is too large. Please choose a smaller one.' });
        resolve({ url: out });
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}
