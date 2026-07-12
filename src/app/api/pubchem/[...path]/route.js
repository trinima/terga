const PUBCHEM_BASE_URL = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';

function normalizePathSegments(pathSegments) {
    if (typeof pathSegments === 'string') {
        pathSegments = [pathSegments];
    }

    if (!Array.isArray(pathSegments) || pathSegments.length === 0) {
        return null;
    }

    const encoded = pathSegments
        .map((segment) => String(segment).trim())
        .filter((segment) => segment !== '')
        .map((segment) => {
            try {
                return decodeURIComponent(segment);
            } catch {
                return segment;
            }
        })
        .map((segment) => encodeURIComponent(segment));

    if (encoded.length === 0) {
        return null;
    }

    return encoded.join('/');
}

export async function GET(request, context) {
    const resolvedParams = await context?.params;
    const normalizedPath = normalizePathSegments(resolvedParams?.path);

    if (!normalizedPath) {
        return Response.json({
            Fault: {
                Code: 'InvalidRequest',
                Message: 'PubChem proxy path is required.',
            },
        }, { status: 400 });
    }

    const search = request.nextUrl.search;
    const upstreamUrl = `${PUBCHEM_BASE_URL}/${normalizedPath}${search}`;

    try {
        const upstreamResponse = await fetch(upstreamUrl, {
            method: 'GET',
            headers: {
                Accept: 'application/json',
            },
            cache: 'no-store',
        });

        const payload = await upstreamResponse.text();
        const contentType = upstreamResponse.headers.get('content-type') ?? 'application/json';

        return new Response(payload, {
            status: upstreamResponse.status,
            headers: {
                'content-type': contentType,
            },
        });
    } catch {
        return Response.json({
            Fault: {
                Code: 'ProxyNetworkError',
                Message: 'Unable to reach the PubChem service from the server.',
            },
        }, { status: 502 });
    }
}