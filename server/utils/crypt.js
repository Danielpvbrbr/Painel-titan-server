function crypt(action, key, texto) {
    action = action.toUpperCase();
    let result = '';

    if (action === 'C') {
        for (let i = 0; i < texto.length; i++) {
            const charCode = texto.charCodeAt(i);
            const keyCode = key.length > 0 ? key.charCodeAt(i % key.length) : 0;
            const xorResult = charCode ^ keyCode;
            result += xorResult.toString(16).padStart(2, '0');
        }
    } else if (action === 'D') {
        for (let i = 0; i < texto.length; i += 2) {
            const hexPair = texto.substring(i, i + 2);
            let charCode = parseInt(hexPair, 16);
            if (key.length > 0) {
                charCode ^= key.charCodeAt((i / 2) % key.length);
            }
            result += String.fromCharCode(charCode);
        }
    }

    return result;
}

module.exports = crypt;
