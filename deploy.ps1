param([Parameter(Mandatory)][string]$Ip)
Set-Location $PSScriptRoot
ssh "root@$Ip" "mkdir -p /opt/formaniciz"
if ($LASTEXITCODE -ne 0) { throw "SSH failed" }
scp -r shared "root@${Ip}:/opt/"
if ($LASTEXITCODE -ne 0) { throw "Copy failed" }
scp -r web api docker-compose.yml "root@${Ip}:/opt/formaniciz/"
if ($LASTEXITCODE -ne 0) { throw "Copy failed" }
ssh "root@$Ip" "bash /opt/shared/setup.sh"
