/* NEX: reconhecimento do rosto para o ponto interno da equipe (20/12).
   Próprio do NEX: roda no aparelho da pessoa, com a biblioteca face-api (MIT) e os modelos servidos
   no próprio site (pasta nex-rosto). Não usa nem altera a biometria do Portal do Colaborador do NEXUM RH.
   O rosto vira uma lista de 128 números (descritor). No cadastro, a pessoa dá o consentimento e a
   proprietária aprova a foto no NEX dono. Em cada batida, o descritor novo é comparado com o cadastrado. */
(function () {
  'use strict';
  var BASE = 'nex-rosto/', pronto = null;
  var LIMITE = 0.5; // distância máxima para considerar a mesma pessoa (quanto menor, mais rígido)
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('Não foi possível carregar o reconhecimento do rosto. Confira a internet.')); }; document.head.appendChild(s); }); }
  function carregar() {
    if (pronto) return pronto;
    pronto = (async function () {
      if (!window.faceapi) await script(BASE + 'face-api.js?v=1.7.15');
      var f = window.faceapi, m = BASE + 'modelo';
      await Promise.all([f.nets.tinyFaceDetector.loadFromUri(m), f.nets.faceLandmark68Net.loadFromUri(m), f.nets.faceRecognitionNet.loadFromUri(m)]);
      return f;
    })();
    pronto.catch(function () { pronto = null; });
    return pronto;
  }
  // um rosto só, bem visível: devolve o descritor e a nota da detecção
  async function ler(fonte) {
    var f = await carregar();
    var todos = await f.detectAllFaces(fonte, new f.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptors();
    if (!todos.length) throw new Error('Não achei um rosto. Fique de frente para a câmera, num lugar iluminado.');
    if (todos.length > 1) throw new Error('Aparece mais de um rosto. Fique sozinho na frente da câmera.');
    var d = todos[0], cx = d.detection.box, w = fonte.videoWidth || fonte.width || 1;
    if (cx.width < w * 0.18) throw new Error('Chegue mais perto da câmera.');
    return { descritor: Array.prototype.map.call(d.descriptor, function (v) { return Math.round(v * 1e5) / 1e5; }), nota: Math.round(d.detection.score * 100) / 100 };
  }
  function distancia(a, b) {
    if (!a || !b || a.length !== b.length) return 9;
    var s = 0; for (var i = 0; i < a.length; i++) { var x = a[i] - b[i]; s += x * x; } return Math.round(Math.sqrt(s) * 1000) / 1000;
  }
  // duas leituras seguidas (meio segundo de intervalo) têm que dar a mesma pessoa: evita foto tremida ou trocada no meio
  async function confirmar(fonte, cadastrado) {
    var a = await ler(fonte); await new Promise(function (r) { setTimeout(r, 500); }); var b = await ler(fonte);
    var dab = distancia(a.descritor, b.descritor);
    if (dab > 0.45) throw new Error('A imagem mudou no meio da leitura. Fique parado e tente de novo.');
    var d = cadastrado ? Math.min(distancia(a.descritor, cadastrado), distancia(b.descritor, cadastrado)) : null;
    return { descritor: b.descritor, nota: b.nota, dist: d, ok: d == null ? null : d <= LIMITE };
  }
  // foto pequena para a proprietária conferir (JPEG de até 200 px)
  function foto(fonte, tam) {
    tam = tam || 200; var w = fonte.videoWidth || fonte.width, h = fonte.videoHeight || fonte.height; if (!w || !h) return '';
    var k = Math.min(1, tam / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    var g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(fonte, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  }
  window.NEXROSTO = { carregar: carregar, ler: ler, confirmar: confirmar, distancia: distancia, foto: foto, LIMITE: LIMITE };
})();
