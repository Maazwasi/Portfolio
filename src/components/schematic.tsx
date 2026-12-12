export function Schematic() {
  return <div className="hero-art" aria-label="Schematic illustration of an autonomous system route" role="img">
    <div className="art-header mono"><span>SYSTEM STUDY / 001</span><span>WASI LAB</span></div>
    <svg className="schematic" viewBox="0 0 560 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#b8c1bf" strokeWidth=".6"/></pattern></defs>
      <rect width="560" height="560" fill="url(#grid)"/>
      <path d="M82 100H438V180H358V278H478V456H118V368H222V180H82Z" fill="none" stroke="#738382" strokeWidth="1.6" strokeDasharray="6 6"/>
      <path d="M118 456V368H222V180H358V278H478V456H304V368H358" fill="none" stroke="#164fca" strokeWidth="4" strokeLinecap="square" strokeLinejoin="miter"/>
      <path d="M82 100H438V180H358" fill="none" stroke="#26383b" strokeWidth="2"/>
      <g fill="#f5f4ef" stroke="#164fca" strokeWidth="3"><rect x="103" y="441" width="30" height="30"/><rect x="207" y="165" width="30" height="30"/><rect x="343" y="263" width="30" height="30"/><rect x="463" y="441" width="30" height="30"/></g>
      <g fill="#164fca" fontFamily="monospace" fontSize="13"><text x="78" y="492">NODE 01</text><text x="191" y="151">NODE 02</text><text x="371" y="262">NODE 03</text><text x="417" y="491">NODE 04</text></g>
      <g stroke="#26383b" strokeWidth="1"><path d="M40 40h30M40 40v30M520 40h-30M520 40v30M40 520h30M40 520v-30M520 520h-30M520 520v-30"/></g>
      <text x="83" y="91" fill="#687073" fontFamily="monospace" fontSize="12">ROUTE GRAPH / CONCEPTUAL</text>
    </svg>
    <div className="art-footer mono"><span>AUTONOMY / NAVIGATION / INTELLIGENCE</span><span>FIG. 01</span></div>
  </div>;
}
