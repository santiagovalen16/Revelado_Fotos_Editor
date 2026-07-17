(function(){
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  const dropzone = document.getElementById('dropzone');
  const dropArea = document.getElementById('dropArea');
  const fileInput = document.getElementById('fileInput');
  const fileMeta = document.getElementById('fileMeta');
  const resetBtn = document.getElementById('resetBtn');
  const newBtn = document.getElementById('newBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const invertSwitch = document.getElementById('invertSwitch');

  let img = null;
  let invert = false;
  let noiseTile = null;

  const sliders = ['brightness','contrast','saturate','temp','hue','sepia','gray','vignette','grain','blur'];
  const defaults = { brightness:100, contrast:100, saturate:100, temp:0, hue:0, sepia:0, gray:0, vignette:0, grain:0, blur:0 };
  const state = Object.assign({}, defaults);

  const presets = {
    natural: defaults,
    warm:    { brightness:106, contrast:104, saturate:118, temp:22, hue:0,  sepia:14, gray:0,   vignette:12, grain:14, blur:0 },
    bw:      { brightness:104, contrast:118, saturate:100, temp:0,  hue:0,  sepia:0,  gray:100, vignette:18, grain:10, blur:0 },
    cool:    { brightness:96,  contrast:112, saturate:92,  temp:-28,hue:-6, sepia:0,  gray:0,   vignette:24, grain:6,  blur:0 },
    vintage: { brightness:102, contrast:96,  saturate:82,  temp:16, hue:8,  sepia:28, gray:0,   vignette:30, grain:22, blur:0 },
    punch:   { brightness:104, contrast:140, saturate:130, temp:6,  hue:0,  sepia:0,  gray:0,   vignette:8,  grain:0,  blur:0 }
  };

  function buildNoiseTile(){
    const t = document.createElement('canvas');
    t.width = 160; t.height = 160;
    const tctx = t.getContext('2d');
    const id = tctx.createImageData(160,160);
    for(let i=0;i<id.data.length;i+=4){
      const v = Math.floor(Math.random()*255);
      id.data[i]=v; id.data[i+1]=v; id.data[i+2]=v; id.data[i+3]=255;
    }
    tctx.putImageData(id,0,0);
    return t;
  }

  function render(){
    if(!img) return;
    const w = canvas.width, h = canvas.height;

    const filterStr = [
      `brightness(${state.brightness}%)`,
      `contrast(${state.contrast}%)`,
      `saturate(${state.saturate}%)`,
      `hue-rotate(${state.hue}deg)`,
      `sepia(${state.sepia}%)`,
      `grayscale(${state.gray}%)`,
      `blur(${state.blur}px)`,
      invert ? 'invert(100%)' : ''
    ].join(' ');

    ctx.clearRect(0,0,w,h);
    ctx.filter = filterStr;
    ctx.drawImage(img, 0, 0, w, h);
    ctx.filter = 'none';

    // temperature tint
    if(state.temp !== 0){
      const warm = state.temp > 0;
      const alpha = Math.min(Math.abs(state.temp)/50, 1) * 0.28;
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = warm ? '#FF9A3D' : '#3D7BFF';
      ctx.fillRect(0,0,w,h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    // grain
    if(state.grain > 0){
      if(!noiseTile) noiseTile = buildNoiseTile();
      const pattern = ctx.createPattern(noiseTile, 'repeat');
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = (state.grain/100) * 0.35;
      ctx.fillStyle = pattern;
      ctx.fillRect(0,0,w,h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    // vignette
    if(state.vignette > 0){
      const grad = ctx.createRadialGradient(w/2,h/2, Math.min(w,h)*0.25, w/2,h/2, Math.max(w,h)*0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(state.vignette/100)*0.85})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,w,h);
    }
  }

  function updateReadouts(){
    document.getElementById('v-brightness').textContent = state.brightness+'%';
    document.getElementById('v-contrast').textContent = state.contrast+'%';
    document.getElementById('v-saturate').textContent = state.saturate+'%';
    document.getElementById('v-temp').textContent = state.temp;
    document.getElementById('v-hue').textContent = state.hue+'°';
    document.getElementById('v-sepia').textContent = state.sepia+'%';
    document.getElementById('v-gray').textContent = state.gray+'%';
    document.getElementById('v-vignette').textContent = state.vignette+'%';
    document.getElementById('v-grain').textContent = state.grain+'%';
    document.getElementById('v-blur').textContent = state.blur+'px';
  }

  function applyState(s){
    Object.assign(state, s);
    sliders.forEach(k => { document.getElementById(k).value = state[k]; });
    updateReadouts();
    render();
  }

  sliders.forEach(key => {
    document.getElementById(key).addEventListener('input', e => {
      state[key] = Number(e.target.value);
      updateReadouts();
      render();
    });
  });

  invertSwitch.addEventListener('click', () => {
    invert = !invert;
    invertSwitch.classList.toggle('on', invert);
    render();
  });

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => applyState(presets[btn.dataset.preset]));
  });

  resetBtn.addEventListener('click', () => { invert=false; invertSwitch.classList.remove('on'); applyState(defaults); });

  function loadFile(file){
    if(!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = e => {
      const image = new Image();
      image.onload = () => {
        img = image;
        const maxW = 1100, maxH = 720;
        let w = image.width, h = image.height;
        const scale = Math.min(1, maxW/w, maxH/h);
        canvas.width = Math.round(w*scale);
        canvas.height = Math.round(h*scale);
        canvas.style.display = 'block';
        dropzone.style.display = 'none';
        resetBtn.disabled = false;
        newBtn.disabled = false;
        downloadBtn.disabled = false;
        fileMeta.textContent = `${file.name.toUpperCase()} · ${canvas.width}×${canvas.height}`;
        applyState(defaults);
      };
      image.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', e => loadFile(e.target.files[0]));

  ['dragenter','dragover'].forEach(ev => dropArea.addEventListener(ev, e => {
    e.preventDefault(); dropzone.classList.add('dragover');
  }));
  ['dragleave','drop'].forEach(ev => dropArea.addEventListener(ev, e => {
    e.preventDefault(); dropzone.classList.remove('dragover');
  }));
  dropArea.addEventListener('drop', e => {
    const file = e.dataTransfer.files[0];
    loadFile(file);
  });

  newBtn.addEventListener('click', () => {
    img = null;
    canvas.style.display = 'none';
    dropzone.style.display = 'block';
    resetBtn.disabled = true;
    newBtn.disabled = true;
    downloadBtn.disabled = true;
    fileMeta.textContent = 'SIN CARGAR';
    fileInput.value = '';
  });

  downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'revelado.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  // sprockets decoration
  const sprocketsL = document.getElementById('sprocketsL');
  for(let i=0;i<14;i++){ const s=document.createElement('span'); sprocketsL.appendChild(s); }

  // clock
  function tick(){
    const d = new Date();
    document.getElementById('clock').textContent = d.toLocaleTimeString('es-CO', {hour:'2-digit',minute:'2-digit',second:'2-digit'});
  }
  tick(); setInterval(tick, 1000);
})();
