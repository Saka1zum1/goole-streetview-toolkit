const matchGen = (gen, pref) => {
    if (pref === 25) return gen === 2 || gen === 3 || gen === 25;
    if (pref === 6) return gen !== 1 && gen !== 5;
    return gen === pref;
};

const origParse = unsafeWindow.JSON.parse;
unsafeWindow.JSON.parse = function(text, reviver) {
    const obj = origParse(text, reviver);
    try {
        if (Array.isArray(obj) && obj.length==2 && obj[1]?.[0]?.length == 20) {
            if(roadNameLabelsHidden()){
                let roadLabel = obj[1]?.[0]?.[5]?.[0]?.[12];
                if(roadLabel){
                    roadLabel.forEach(el => {
                        el[0][0][2] = null;
                    });
                }
            }

            if (!CONFIG.POI_VISIBILITY){
                obj[1][0][5][0][9] = [];
            }
        }
        else if (Array.isArray(obj) && obj.length === 1 && Array.isArray(obj[0]) && obj[0].length > 0 && obj[0][0]?.[3]?.includes?.('pegman_v3')) {
            rememberPegmanCatalog(obj);
        }
        else if (Array.isArray(obj) && obj.length === 11 && obj[0]?.length > 1 && CONFIG.COVERAGE_PREFERENCE!= 0) {
            const rootPanoId = obj[0][0][0];
            if (!rootPanoId || rootPanoId?.startsWith('CIHM0')) return obj;

            const metadata = origParse(fetchGooglePanoramaSync('GetMetadata', rootPanoId));
            if (!metadata || metadata.length < 2) return obj;

            const year = metadata[1][0][6][7][0];
            const month = metadata[1][0][6][7][1];
            const date = new Date(year, month - 1);

            const rootGen = getGeneration(metadata[1][0][2][2][0], metadata[1][0][5][0][1][4], metadata[1][0][5][0][1][0][2], date, true)

            if (CONFIG.COVERAGE_PREFERENCE != 6 && rootGen === CONFIG.COVERAGE_PREFERENCE) return obj;
            else if(CONFIG.COVERAGE_PREFERENCE == 6 && rootGen!= 5 && rootGen!= 1) return obj;

            const panoEntries = metadata[1][0][5][0][8];
            const panoMap = metadata[1][0][5][0][3][0];

            const panoIds = panoEntries.map(e => panoMap?.[e[0]]?.[0]?.[0] != 10 && panoMap?.[e[0]]?.[0]?.[1]);
            if(panoIds.length < 1) return obj;
            const metas = origParse(fetchGooglePanoramaSync('GetMetadata', panoIds));
            for (const meta of metas[1]) {
                const year = meta?.[6]?.[7]?.[0];
                const month = meta?.[6]?.[7]?.[1];
                const date = new Date(year, month - 1);
                const gen = getGeneration(meta?.[2]?.[2]?.[0], meta?.[5]?.[0]?.[1]?.[4], meta?.[5]?.[0]?.[1]?.[0]?.[2], date, true);
                if (matchGen(gen, CONFIG.COVERAGE_PREFERENCE)) {
                    const panoId = meta?.[1]?.[1];
                    obj[0][0][0] = panoId;
                    obj[0][0][21][1] = panoId;
                    break;
                }
            }
        }
    } catch(e) {
    }
    finally{
        return obj;
    }
};

const origFetch = unsafeWindow.fetch;

unsafeWindow.fetch = async function(input, init) {
    const request = input instanceof Request ? input : null;
    const url = request ? request.url : String(input);

    if (url.includes("batchexecute?rpcids=hspqX") && !CONFIG.UNOFFICIAL_COVERAGE) {
        let body = init?.body;

        if (body === undefined && request) body = await request.clone().text();

        if (typeof body === "string" && body.includes("f.req")) {
            let params = body.split("&").map(kv => kv.split("="));

            for (let i = 0; i < params.length; i++) {
                if (params[i][0] === "f.req") {
                    let raw = decodeURIComponent(params[i][1]);
                    let outer = JSON.parse(raw);
                    let inner = JSON.parse(outer[0][0][1]);

                    inner[4][6][0][4] = [2, 0, 3];
                    inner[4][6][0][5] = [2, 1, 2];
                    inner[4][6][0][6] = [2, 0, 4];

                    outer[0][0][1] = JSON.stringify(inner);
                    params[i][1] = encodeURIComponent(JSON.stringify(outer));
                }
            }

            const newBody = params.map(kv => kv.join("=")).join("&");

            if (request) {
                const newRequest = new Request(request, {body: newBody});
                return origFetch.call(this, newRequest, init);
            }

            return origFetch.call(this, input, {...init, body: newBody});
        }
    }

    return origFetch.call(this, input, init);
};
