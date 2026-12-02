$port = 5173
$root = $PSScriptRoot
if (-not $root) { $root = (Get-Location).Path }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Write-Host "HTTP server successfully started at http://localhost:$port/"
} catch {
    # If 5173 is in use, fallback to 8080 or another port
    $port = 8080
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://localhost:$port/")
    $listener.Start()
    Write-Host "HTTP server successfully started at http://localhost:$port/"
}

$mimeTypes = @{
    ".html" = "text/html; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".jpg"  = "image/jpeg"
    ".jpeg" = "image/jpeg"
    ".png"  = "image/png"
    ".svg"  = "image/svg+xml"
    ".ico"  = "image/x-icon"
}

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $reqPath = [System.Uri]::UnescapeDataString($request.RawUrl.Split('?')[0])
        if ($reqPath -eq "/" -or [string]::IsNullOrEmpty($reqPath)) {
            $relPath = "index.html"
        } else {
            $relPath = $reqPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
        }

        $fullPath = [System.IO.Path]::Combine($root, $relPath)

        if ([System.IO.File]::Exists($fullPath)) {
            $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
            $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { "application/octet-stream" }
            $response.ContentType = $contentType
            
            if ($ext -eq ".html" -or $ext -eq ".css" -or $ext -eq ".js") {
                $response.Headers.Add("Cache-Control", "no-cache, no-store, must-revalidate")
            } else {
                $response.Headers.Add("Cache-Control", "public, max-age=86400")
            }

            $bytes = [System.IO.File]::ReadAllBytes($fullPath)
            $response.ContentLength64 = $bytes.Length
            $response.StatusCode = 200
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $response.ContentLength64 = $errBytes.Length
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    }
} finally {
    $listener.Stop()
}
