const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return res.json();
}

export function newGame() {
  return request('/new-game', { method: 'POST' });
}

export function getState() {
  return request('/state');
}

export function nextYear() {
  return request('/next-year', { method: 'POST' });
}

export function assignCareer(memberId, career) {
  return request('/assign-career', {
    method: 'POST',
    body: JSON.stringify({ memberId, career }),
  });
}

export function buyProperty(type) {
  return request('/buy-property', {
    method: 'POST',
    body: JSON.stringify({ type }),
  });
}

export function getProposals() {
  return request('/proposals');
}

export function acceptProposal(proposalId) {
  return request('/proposal/accept', {
    method: 'POST',
    body: JSON.stringify({ proposalId }),
  });
}

export function rejectProposal(proposalId) {
  return request('/proposal/reject', {
    method: 'POST',
    body: JSON.stringify({ proposalId }),
  });
}

export function getAlliances() {
  return request('/alliances');
}

export function getRetainers() {
  return request('/retainers');
}

export function getRetainerPool() {
  return request('/retainer-pool');
}

export function hireRetainer(retainerId) {
  return request('/retainer/hire', {
    method: 'POST',
    body: JSON.stringify({ retainerId }),
  });
}

export function raiseRetainer(retainerId) {
  return request('/retainer/raise', {
    method: 'POST',
    body: JSON.stringify({ retainerId }),
  });
}

export function dismissRetainer(retainerId) {
  return request('/retainer/dismiss', {
    method: 'POST',
    body: JSON.stringify({ retainerId }),
  });
}
