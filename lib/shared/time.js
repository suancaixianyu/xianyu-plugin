// src/shared/time.ts
function timeDiff(start, end) {
	return Math.floor((end - start) / 1e3);
}

export { timeDiff };