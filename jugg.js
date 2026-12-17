function generate_juggling_braid (f_0) {
	const M = Math.max.apply(Math,f_0)
	const f = {};
	for (const [i, x] of f_0.entries()) {
		f[i+1] = x;
	}
	const n = f_0.length;
	const A = [];
	for (let i in f) {
		if (f_0[i-1] > n) {
			A.push(i);
		}
	}
	const k = A.length;

	function F(x) {
		if (x in f) {
			return f[x];
		} else {
			q = Math.floor(x/n);
			r = x % n;
			return f[r] + n*q;
		}
	}

	function braid_311(a, B=[]) {
			const m = Math.min(...a.map(x => F(x)));
			let i0;
			const k = a.length;
			console.log("a = "+a)
			for (let i = 0; i < k; i++) {
				if (F(a[i]) === m) {
					i0 = i + 1;
					break;
				}
			}
			const j0 = Math.max(...a.filter(x => x <= F(a[i0-1]) && x >= 1 && x <= n).map(x => a.indexOf(x) + 1));
			console.log("i0 = "+i0+" j0 = "+j0)
			for (let l = i0; l < j0; l++) {
				B.push(l);
			}
			a = [...a.filter((_, i) => i !== i0-1), F(a[i0-1])].sort((a,b) => a-b);
			if (a.every(x => x > n)) {
				return B;
			} else {
				return braid_311(a, B);
			}
	}
	const aa = A.map(j => F(j) - n).sort();
	return [...braid_311(aa)].reverse();
}

function generate_positroid_pair(f_0) {
	const f = {};
	for (const [i, x] of f_0.entries()) {
		f[i+1] = x;
	}
	const n = f_0.length;
	const a = [];
	for (let i in f) {
		if (f_0[i-1] > n) {
			a.push(i);
		}
	}
	const k = a.length;

	function F(x) {
		if (x in f) {
			return f[x];
		} else {
			q = Math.floor(x/n);
			r = x % n;
			return f[r] + n*q;
		}
	}
	function invert_perm(P) {
		return Array.from({length: P.length}, (_, i) => [i+1, P[i]]).sort((a, b) => a[1] - b[1]).map(([i, _]) => i);
	}
	const i = Object.keys(f).filter(k => F(parseInt(k)) > n).sort((a, b) => a - b);
	const j = Object.keys(f).filter(k => F(parseInt(k)) <= n).sort((a, b) => a - b);
	const w_inv = i.concat(j);
	const u_inv = i.map(x => F(parseInt(x))-n).concat(j.map(x => F(parseInt(x))));
	return [invert_perm(u_inv),invert_perm(w_inv)];
}

function draw_juggling_braid(p,cyclic=false) {
	function F(x) {
		if (x in f) {
			return f[x];
		} else {
			q = Math.floor(x/n);
			r = x % n;
			return f[r] + n*q;
		}
	}

	raw_input = document.getElementById("affine_perm"+String(p)).value.split(",");
	const f_0 = Array.from(raw_input, x => parseInt(x))
	const f = {};
	for (const [i, x] of f_0.entries()) {
		f[i+1] = x;
	}
	const M = Math.max.apply(Math,f_0)
	const n = f_0.length;
	braid = generate_juggling_braid(f_0)
	positroid_pair = generate_positroid_pair(f_0)
	document.getElementById("braid"+String(p)).innerHTML = braid;
	document.getElementById("positroid"+String(p)).innerHTML = "u = ("+positroid_pair[0]+")"+", w = ("+positroid_pair[1]+")";

	function drawLine(ctx,x1,y1,x2,y2,dashed=false,stroke="black",width=2) {
		ctx.beginPath();
		if (dashed){
			ctx.setLineDash([5,10]);
		} else {
			ctx.setLineDash([]);
		}
		ctx.moveTo(x1, y1);
		ctx.lineTo(x2, y2);
		ctx.strokeStyle = stroke;
		ctx.lineWidth = width;
		ctx.stroke();
	}
	function drawArc(ctx,x,y,r,dashed=false,stroke="black",width=2) {
		ctx.beginPath();
		if (dashed){
			ctx.setLineDash([5,10]);
		} else {
			ctx.setLineDash([]);
		}
		ctx.ellipse(x,y,r,0.7*r,0,Math.PI,0)
		ctx.strokeStyle = stroke;
		ctx.lineWidth = width;
		ctx.stroke();
	}
	function drawDot(ctx,x,y) {
		ctx.beginPath();
		ctx.arc(x,y,5,0,2*Math.PI);
		ctx.fillStyle = "black";
		ctx.fill();
		ctx.strokeStyle = "black";
		ctx.stroke();
	}

	canvas = document.getElementById("braid_diagram"+String(p))
	if (canvas.getContext) {
		ctx = canvas.getContext("2d");
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.font = "18px sans-serif";
		ctx.textAlign = "center";
	label_x = canvas.width/(M+1);
		line_height = 7*canvas.height/8;
		drawLine(ctx,0,line_height,canvas.width,line_height);
		for (var i = 1; i <= M; i++) {
			drawLine(ctx,label_x*i,line_height-5,label_x*i,line_height+5);
			ctx.fillText(i,label_x*i,line_height+25);
		}
		dashed_x = label_x*(n+1)-label_x/2
		drawLine(ctx,dashed_x,0,dashed_x,canvas.height,true)
		max_radius = 0
		for (var i = 1; i <= n; i++) {
			c_x = label_x*(F(i)+i)/2;
			c_y = line_height;
			r = label_x*(F(i)-i)/2;
			if (r > max_radius) {
				max_radius = r;
			};
			if (r > 0) {
				drawArc(ctx,c_x,c_y,r);
				if (cyclic) {
					dashed_x_cyclic = label_x/2;
					drawLine(ctx,dashed_x_cyclic,0,dashed_x_cyclic,canvas.height,true)
					c_x_cyclic = label_x*(F(i)+i)/2-dashed_x+label_x/2;
					drawArc(ctx,c_x_cyclic,c_y,r,false,"red");
				}
			} else {
				drawDot(ctx,c_x,c_y);
			}
		}
	}
}
function ex(p){
	switch (p) {
		case 1:
			document.getElementById("affine_perm1").value = "3,4,9,6,7,12,8";
			break;
		case 2:
			document.getElementById("affine_perm1").value = "3,5,8,6,7,11,9";
			break;
		case 3:
			document.getElementById("affine_perm1").value = "8,9,10,4,5,6,7";
			break;
		case 4:
			document.getElementById("affine_perm1").value = "4,5,6,7,8,9,10";
			break;
		case 5:
			document.getElementById("affine_perm1").value = "5,2,7,4";
			break;
		case 6:
			document.getElementById("affine_perm1").value = "4,6,7,8,10";
			break;
	}
}

function permutator(inputArr) {
	var results = [];
	function permute(arr, memo) {
		var cur, memo = memo || [];
		for (var i = 0; i < arr.length; i++) {
			cur = arr.splice(i, 1);
			if (arr.length === 0) {
				results.push(memo.concat(cur));
			}
			permute(arr.slice(), memo.concat(cur));
			arr.splice(i, 0, cur[0]);
		}
		return results;
	}
	return permute(inputArr);
}

function groupBy(arr, keyFn) {
	const acc = {};
	for (const a of arr) {
		const key = keyFn(a);
		if (key in acc) {
			acc[key].push(a);
		} else {
			acc[key] = [a];
		}
	}
	return acc;
}

function positroidPairToAffinePerm(u, w, k) {
	const n = u.length;
	const add_n = x => x + n;
	const u_corrected = [...u.map(add_n).slice(0, k), ...u.slice(k)];
	const combined = [...w.map((val, index) => [val, u_corrected[index]])].sort((a, b) => a[0] - b[0]);
	return combined.map(T => T[1]);
}

function permMultiply(u, w) {
	return u.map((_, i) => u[w[i]-1]);
}

function permL(w) {
	let inversions = 0;
	const n = w.length;
	for (let i = 0; i < n; i++) {
		for (let j = i + 1; j < n; j++) {
			if (w[i] > w[j]) {
				inversions++;
			}
		}
	}
	return inversions;
}


function isGrassmannian(k, z) {
	for (let i = 0; i < z.length - 1; i++) {
		if (i == k - 1) {
			continue;
		}
		if (z[i] >= z[i + 1]) {
			return false;
		}
	}
	return true;
}


function isParabolic(k, z) {
	let firstK = z.slice(0, k);
	let expectedSet = new Set(Array.from({length: k}, (_, i) => i + 1));
	return (new Set(firstK).size == expectedSet.size) && Array.from(expectedSet).every(val => firstK.includes(val));
}

function equivClass(k, interval) {
	let [u, w] = interval;
	let n = u.length;
	let result = [];
	let l = permL(w) - permL(u);
	let zPermutations = permutator(Array.from({length: n}, (_, i) => i + 1));
	for (const z of zPermutations) {
		if (isParabolic(k, z)) {
			let newU = permMultiply(u, z);
			let newW = permMultiply(w, z);
			let newL = permL(newW) - permL(newU);
			if (newL === l) {
				result.push([newU, newW]);
			}
		}
	}
	return result;
}

function bruhatLeq(u, w) {
	let n = u.length;
	for (let k = 1; k <= n; k++) {
		let setU = Array.from({length: k}, (_, i) => i).map(i => u[i]).sort((a, b) => a - b);
		let setW = Array.from({length: k}, (_, i) => i).map(i => w[i]).sort((a, b) => a - b);
		if (setU.some((e, i) => e > setW[i])) {
			return false;
		}
	}
	return true;
}

function bruhatContained(interval1, interval2) {
	let [x, y] = interval1;
	let [u, w] = interval2;
	return bruhatLeq(u, x) && bruhatLeq(y, w);
}

function positroidLeq(k, interval1, interval2) {
	let eL1 = equivClass(k, interval1);
	let eL2 = equivClass(k, interval2);
	return eL1.some(eI1 => eL2.some(eI2 => bruhatContained(eI1, eI2)));
}


function positroidPairs(k, n) {
	let permutations = permutator(Array.from({length: n}, (_, i) => i + 1));
	const result = [];
	for (const u of permutations) {
		for (const w of permutations) {
			if (bruhatLeq(u, w) && isGrassmannian(k, w)) {
				result.push([u, w]);
			}
		}
	}
	return result;
}

function generate_positroids() {
	let k = parseInt(document.getElementById("gr_k").value);
	let n = parseInt(document.getElementById("gr_n").value);
	let pairs = positroidPairs(k, n);
	const pDim = p => permL(p[1]) - permL(p[0]);
	let strata = [];
	pairs.sort((a, b) => pDim(a) - pDim(b));
	grouped = groupBy(pairs,pDim);
	strata = Object.values(grouped);

	strataBox = document.getElementById("box");
	strataBox.innerHTML = "";

	for (let d = 0; d <= k * (n - k); d++) {
		ss = "There are " + strata[d].length + " strata of dimension " + d + ":<br>";
		strataBox.innerHTML += ss;
		for (let s of strata[d]) {
			s = positroidPairToAffinePerm(s[0],s[1],k);
			b = generate_juggling_braid(s);
			strataBox.innerHTML += "f = [" + s + "], J<sub>k</sub>(f) = " + b + "<br>";
		}
	}
	if (n < 5) {
		for (let d = 0; d < k * (n - k); d++) {
			strataBox.innerHTML += "<br>Covering relations between positroid strata of dimensions " + d + " and " + String(d+1) +":<br>";
			for (const positroid1 of strata[d]) {
				for (const positroid2 of strata[d + 1]) {
					if (positroidLeq(k, positroid1, positroid2)) {
						sp1 = positroidPairToAffinePerm(positroid1[0],positroid1[1],k);
						b1 = generate_juggling_braid(sp1);
						sp2 = positroidPairToAffinePerm(positroid2[0],positroid2[1],k);
						b2 = generate_juggling_braid(sp2);
						strataBox.innerHTML += "[" + sp1 + "] > [" + sp2 + "] (" + b1 + " > " + b2 + ")<br>";
					}
				}
			}
		}
	}
	
}