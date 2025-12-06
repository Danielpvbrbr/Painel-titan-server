const formatDateTime = (dataISO) => {
    if (dataISO) {
        const [date, hour] = dataISO.split(" ");
        const [dia, mes, ano] = date.split("/");

        return (`${ano}-${mes}-${dia} ${hour}`);
    }

    return ""
}

module.exports = { formatDateTime }