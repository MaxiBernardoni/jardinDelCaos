(function () {
	const { Engine, Render, Runner, World, Bodies, Body, Composite, Composites, Events } = Matter;

	const canvas = document.getElementById('world');
	const engine = Engine.create();
	const world = engine.world;

	const render = Render.create({
		element: document.body,
		canvas,
		engine,
		options: { width: window.innerWidth, height: window.innerHeight - 64 - 28, wireframes: false, background: 'transparent', pixelRatio: window.devicePixelRatio || 1 }
	});
	Render.run(render);
	const runner = Runner.create();
	Runner.run(runner, engine);

	function resize() {
		Render.setPixelRatio(render, window.devicePixelRatio || 1);
		render.canvas.width = window.innerWidth;
		render.canvas.height = window.innerHeight - 64 - 28;
		Render.lookAt(render, { min: { x: 0, y: 0 }, max: { x: render.canvas.width, y: render.canvas.height } });
		updateBounds();
	}
	window.addEventListener('resize', resize);

	let boundaries = [];
	function updateBounds() {
		boundaries.forEach(b => World.remove(world, b));
		boundaries = [];
		const w = render.canvas.width, h = render.canvas.height;
		const thickness = 80;
		boundaries.push(Bodies.rectangle(w/2, h + thickness/2, w + thickness*2, thickness, { isStatic: true, render: { fillStyle: '#16203f' }}));
		boundaries.push(Bodies.rectangle(-thickness/2, h/2, thickness, h, { isStatic: true, render: { fillStyle: '#16203f' }}));
		boundaries.push(Bodies.rectangle(w + thickness/2, h/2, thickness, h, { isStatic: true, render: { fillStyle: '#16203f' }}));
		boundaries.push(Bodies.rectangle(w/2, -thickness/2, w + thickness*2, thickness, { isStatic: true, render: { fillStyle: '#16203f' }}));
		boundaries.forEach(b => World.add(world, b));
	}

	function randomColor() {
		const hues = [200, 220, 260, 180, 300];
		const h = hues[Math.floor(Math.random()*hues.length)];
		const s = 70 + Math.floor(Math.random()*20);
		const l = 50 + Math.floor(Math.random()*10);
		return `hsl(${h} ${s}% ${l}%)`;
	}

	function spawnRandom(x, y) {
		const size = 20 + Math.random()*40;
		const options = { restitution: 0.6, frictionAir: currentMode === 'gelatina' ? 0.06 : 0.01, render: { fillStyle: randomColor() } };
		let body;
		if (Math.random() < 0.5) body = Bodies.circle(x, y, size/2, options);
		else body = Bodies.rectangle(x, y, size, size, options);
		Body.setAngularVelocity(body, (Math.random()-0.5) * 0.2);
		Body.setVelocity(body, { x: (Math.random()-0.5)*6, y: (Math.random()-0.5)*2 });
		World.add(world, body);
	}

	function rainObjects(kind) {
		const w = render.canvas.width;
		for (let i=0;i<24;i++) {
			const x = 40 + Math.random()*(w-80);
			if (kind === 'piano') {
				const body = Bodies.rectangle(x, -50 - Math.random()*200, 80, 24, { restitution: 0.2, density: 0.01, render: { fillStyle: '#df7e7e' }});
				Body.setAngle(body, (Math.random()-0.5) * 0.6);
				World.add(world, body);
			} else {
				spawnRandom(x, -50 - Math.random()*200);
			}
		}
		flashStatus(kind === 'piano' ? 'Lluvia de pianos' : 'Lluvia de objetos');
	}

	let currentMode = 'normal';
	function applyMode(mode) {
		currentMode = mode;
		if (mode === 'lateral') {
			engine.gravity.x = 0.8; engine.gravity.y = 0.2;
		} else {
			engine.gravity.x = 0; engine.gravity.y = parseFloat(gravityRange.value);
		}
		Composite.allBodies(world).forEach(b => {
			b.frictionAir = mode === 'gelatina' ? 0.06 : 0.01;
			restColor(b);
		});
		flashStatus('Modo: ' + mode);
	}

	function restColor(b) {
		if (!b.render) return;
		if (currentMode === 'gelatina') b.render.fillStyle = 'hsl(280 80% 60%)';
	}

	function floorLava() {
		if (!boundaries[0]) return;
		boundaries[0].render.fillStyle = '#f24c3d';
		flashStatus('¡Suelo lava!');
		setTimeout(() => {
			boundaries[0].render.fillStyle = '#16203f';
		}, 3000);
	}

	function flashStatus(text) {
		const s = document.getElementById('statusText');
		s.textContent = text;
		s.style.opacity = '1';
		setTimeout(() => { s.style.opacity = '0.8'; s.textContent = 'Listo'; }, 2000);
	}

	canvas.addEventListener('pointerdown', (e) => {
		const rect = canvas.getBoundingClientRect();
		spawnRandom(e.clientX - rect.left, e.clientY - rect.top);
	});

	const gravityRange = document.getElementById('gravityRange');
	gravityRange.addEventListener('input', () => {
		if (currentMode !== 'lateral') engine.gravity.y = parseFloat(gravityRange.value);
	});
	const physicsMode = document.getElementById('physicsMode');
	physicsMode.addEventListener('change', () => applyMode(physicsMode.value));
	const spawnBtn = document.getElementById('spawnBtn');
	spawnBtn.addEventListener('click', () => rainObjects('random'));
	const pianosBtn = document.getElementById('pianosBtn');
	pianosBtn.addEventListener('click', () => rainObjects('piano'));
	const lavaBtn = document.getElementById('lavaBtn');
	lavaBtn.addEventListener('click', floorLava);

	resize();
	applyMode('normal');
})();


