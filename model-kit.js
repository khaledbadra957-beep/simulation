/* Optional Sculta scenes. Call from the lab's 3D build, after creating the fallback. */
window.ModelKit = (() => {
  const files = new Map();
  let loader;

  function install(TH) {
    if (TH.GLTFLoader) return Promise.resolve();
    if (!loader) {
      loader = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'vendor/GLTFLoader.js';
        script.onload = () => TH.GLTFLoader ? resolve() : reject();
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }
    return loader;
  }

  function load(TH, name) {
    if (!files.has(name)) {
      files.set(name, new Promise(resolve => {
        // Let the first frame with the simple apparatus reach the screen.
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      }).then(() => install(TH)).then(() => new Promise((resolve, reject) => {
        new TH.GLTFLoader().load('models/' + name + '.glb', resolve, undefined, reject);
      })));
    }
    return files.get(name);
  }

  function mount(TH, name, current, attach) {
    if (location.protocol === 'file:' || navigator.onLine === false) return;
    load(TH, name).then(model => {
      if (!current()) return;
      const parts = Object.create(null);
      for (const node of model.scene.children) {
        const copy = node.clone(true);
        copy.traverse(mesh => {
          if (mesh.isMesh) mesh.userData.keepShape = true;
        });
        parts[node.name] = copy;
      }
      attach(parts);
    }).catch(() => { /* Optional asset unavailable. Keep the original meshes. */ });
  }

  return {mount};
})();
