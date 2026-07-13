const CPK_STYLE_BY_SYMBOL = {
    H:  { color: '#FFFFFF', radius: 1.2 },
    C:  { color: '#303030', radius: 1.7 },
    N:  { color: '#3050F8', radius: 1.55 },
    O:  { color: '#FF0D0D', radius: 1.52 },
    F:  { color: '#90E050', radius: 1.47 },
    P:  { color: '#FF8000', radius: 1.8 },
    S:  { color: '#FFFF30', radius: 1.8 },
    Cl: { color: '#1FF01F', radius: 1.75 },
    Br: { color: '#A62929', radius: 1.85 },
    I:  { color: '#940094', radius: 1.98 },
};

const DEFAULT_CPK_STYLE = { color: '#9CA3AF', radius: 1.7 };

function getCpkStyle(symbol) {
    return CPK_STYLE_BY_SYMBOL[symbol] ?? DEFAULT_CPK_STYLE;
}

export { CPK_STYLE_BY_SYMBOL, DEFAULT_CPK_STYLE, getCpkStyle };
