// The front page is no page of MyST, and a click inside MyST changes the page without loading it: then the address is loaded once more.
export default { render: () => { const first = performance.getEntriesByType('navigation')[0]?.name; if (first && new URL(first).pathname !== location.pathname) location.reload() } }
