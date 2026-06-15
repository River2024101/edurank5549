@echo off
setlocal EnableExtensions
title PYQ Builder V5 - Fixed Single File
echo ===============================================================
echo PYQ BUILDER V5 - FIXED SINGLE FILE
echo ===============================================================
echo This version creates the Python file using certutil/base64.
echo It fixes the blank-folder and PowerShell terminator error.
echo.
set "OUT=%USERPROFILE%\Desktop\PYQ_BUILDER_OUTPUT"
if not exist "%OUT%" mkdir "%OUT%"
set "B64=%OUT%\pyq_builder_v5.py.b64"
set "PYFILE=%OUT%\pyq_builder_v5.py"
del "%B64%" >nul 2>nul
del "%PYFILE%" >nul 2>nul
echo Creating downloader script...
> "%B64%" echo aW1wb3J0IG9zLCByZSwgc3lzLCB0aW1lLCB6aXBmaWxlLCB0cmFjZWJhY2sKZnJvbSBwYX
>> "%B64%" echo RobGliIGltcG9ydCBQYXRoCmZyb20gaHRtbC5wYXJzZXIgaW1wb3J0IEhUTUxQYXJzZXIK
>> "%B64%" echo ZnJvbSB1cmxsaWIucmVxdWVzdCBpbXBvcnQgUmVxdWVzdCwgdXJsb3Blbgpmcm9tIHVybG
>> "%B64%" echo xpYi5wYXJzZSBpbXBvcnQgdXJsam9pbiwgdXJscGFyc2UsIHVucXVvdGUsIHBhcnNlX3Fz
>> "%B64%" echo CgpZRUFSUyA9IHNldChzdHIoeSkgZm9yIHkgaW4gcmFuZ2UoMjAxNiwgMjAyNikpCkRFU0
>> "%B64%" echo tUT1AgPSBQYXRoLmhvbWUoKSAvICdEZXNrdG9wJwppZiBub3QgREVTS1RPUC5leGlzdHMo
>> "%B64%" echo KToKICAgIERFU0tUT1AgPSBQYXRoLmN3ZCgpCk9VVCA9IERFU0tUT1AgLyAnUFlRX0JVSU
>> "%B64%" echo xERVJfT1VUUFVUJwpPVVQubWtkaXIocGFyZW50cz1UcnVlLCBleGlzdF9vaz1UcnVlKQpM
>> "%B64%" echo T0cgPSBPVVQgLyAnQlVJTERfTE9HLnR4dCcKTE9HLndyaXRlX3RleHQoJ1BZUSBCdWlsZG
>> "%B64%" echo VyIFY1IGxvZ1xuJyArICc9Jyo3MCArICdcbicsIGVuY29kaW5nPSd1dGYtOCcpCgpIRUFE
>> "%B64%" echo RVJTID0geydVc2VyLUFnZW50JzogJ01vemlsbGEvNS4wIChXaW5kb3dzIE5UIDEwLjA7IF
>> "%B64%" echo dpbjY0OyB4NjQpIFBZUUJ1aWxkZXJWNS8xLjAnfQoKCmRlZiBsb2cobXNnKToKICAgIHBy
>> "%B64%" echo aW50KG1zZykKICAgIHdpdGggb3BlbihMT0csICdhJywgZW5jb2Rpbmc9J3V0Zi04JykgYX
>> "%B64%" echo MgZjoKICAgICAgICBmLndyaXRlKHN0cihtc2cpICsgJ1xuJykKCgpkZWYgc2FmZV9uYW1l
>> "%B64%" echo KHMsIG1heF9sZW49MTIwKToKICAgIHMgPSB1bnF1b3RlKHN0cihzIG9yICdmaWxlJykpCi
>> "%B64%" echo AgICBzID0gcmUuc3ViKHInWzw+OiIvXFx8PypdKycsICdfJywgcykKICAgIHMgPSByZS5z
>> "%B64%" echo dWIocidccysnLCAnXycsIHMpLnN0cmlwKCcuXyAnKQogICAgcmV0dXJuIChzWzptYXhfbG
>> "%B64%" echo VuXSBvciAnZmlsZScpCgoKY2xhc3MgTGlua1BhcnNlcihIVE1MUGFyc2VyKToKICAgIGRl
>> "%B64%" echo ZiBfX2luaXRfXyhzZWxmKToKICAgICAgICBzdXBlcigpLl9faW5pdF9fKCkKICAgICAgIC
>> "%B64%" echo BzZWxmLmxpbmtzID0gW10KICAgICAgICBzZWxmLl9ocmVmID0gTm9uZQogICAgICAgIHNl
>> "%B64%" echo bGYuX3RleHQgPSBbXQogICAgZGVmIGhhbmRsZV9zdGFydHRhZyhzZWxmLCB0YWcsIGF0dH
>> "%B64%" echo JzKToKICAgICAgICBpZiB0YWcubG93ZXIoKSA9PSAnYSc6CiAgICAgICAgICAgIGQgPSBk
>> "%B64%" echo aWN0KGF0dHJzKQogICAgICAgICAgICBzZWxmLl9ocmVmID0gZC5nZXQoJ2hyZWYnKQogIC
>> "%B64%" echo AgICAgICAgICBzZWxmLl90ZXh0ID0gW10KICAgIGRlZiBoYW5kbGVfZGF0YShzZWxmLCBk
>> "%B64%" echo YXRhKToKICAgICAgICBpZiBzZWxmLl9ocmVmOgogICAgICAgICAgICBzZWxmLl90ZXh0Lm
>> "%B64%" echo FwcGVuZChkYXRhKQogICAgZGVmIGhhbmRsZV9lbmR0YWcoc2VsZiwgdGFnKToKICAgICAg
>> "%B64%" echo ICBpZiB0YWcubG93ZXIoKSA9PSAnYScgYW5kIHNlbGYuX2hyZWY6CiAgICAgICAgICAgIH
>> "%B64%" echo NlbGYubGlua3MuYXBwZW5kKChzZWxmLl9ocmVmLCAnICcuam9pbihzZWxmLl90ZXh0KS5z
>> "%B64%" echo dHJpcCgpKSkKICAgICAgICAgICAgc2VsZi5faHJlZiA9IE5vbmUKICAgICAgICAgICAgc2
>> "%B64%" echo VsZi5fdGV4dCA9IFtdCgoKZGVmIGZldGNoKHVybCwgdGltZW91dD02MCk6CiAgICByZXEg
>> "%B64%" echo PSBSZXF1ZXN0KHVybCwgaGVhZGVycz1IRUFERVJTKQogICAgd2l0aCB1cmxvcGVuKHJlcS
>> "%B64%" echo wgdGltZW91dD10aW1lb3V0KSBhcyByOgogICAgICAgIHJldHVybiByLnJlYWQoKSwgci5o
>> "%B64%" echo ZWFkZXJzLmdldCgnY29udGVudC10eXBlJywnJykKCgpkZWYgcGFnZV9saW5rcyh1cmwpOg
>> "%B64%" echo ogICAgdHJ5OgogICAgICAgIGRhdGEsIGN0eXBlID0gZmV0Y2godXJsLCB0aW1lb3V0PTYw
>> "%B64%" echo KQogICAgICAgIGh0bWwgPSBkYXRhLmRlY29kZSgndXRmLTgnLCBlcnJvcnM9J2lnbm9yZS
>> "%B64%" echo cpCiAgICAgICAgcCA9IExpbmtQYXJzZXIoKTsgcC5mZWVkKGh0bWwpCiAgICAgICAgbGlu
>> "%B64%" echo a3MgPSBbKHVybGpvaW4odXJsLCBoKSwgdCkgZm9yIGgsdCBpbiBwLmxpbmtzIGlmIGhdCi
>> "%B64%" echo AgICAgICAgbG9nKGYnRm91bmQge2xlbihsaW5rcyl9IGxpbmtzIG9uIHt1cmx9JykKICAg
>> "%B64%" echo ICAgICByZXR1cm4gbGlua3MKICAgIGV4Y2VwdCBFeGNlcHRpb24gYXMgZToKICAgICAgIC
>> "%B64%" echo Bsb2coZidFUlJPUiByZWFkaW5nIHBhZ2Uge3VybH06IHtlfScpCiAgICAgICAgcmV0dXJu
>> "%B64%" echo IFtdCgoKZGVmIGxvb2tzX3BkZl9vcl96aXAodXJsLCB0ZXh0PScnKToKICAgIGxvdyA9IC
>> "%B64%" echo h1cmwgKyAnICcgKyB0ZXh0KS5sb3dlcigpCiAgICByZXR1cm4gYW55KHggaW4gbG93IGZv
>> "%B64%" echo ciB4IGluIFsnLnBkZicsICcuemlwJywgJ2Rvd25sb2FkJywgJ2RyaXZlLmdvb2dsZS5jb2
>> "%B64%" echo 0nXSkKCgpkZWYgZ29vZ2xlX2RyaXZlX2RpcmVjdCh1cmwpOgogICAgIyBDb252ZXJ0IGNv
>> "%B64%" echo bW1vbiBHb29nbGUgRHJpdmUgZmlsZSBsaW5rcyB0byB1YyBkb3dubG9hZCBsaW5rcy4KIC
>> "%B64%" echo AgIG0gPSByZS5zZWFyY2gocidkcml2ZVwuZ29vZ2xlXC5jb20vZmlsZS9kLyhbXi9dKykn
>> "%B64%" echo LCB1cmwpCiAgICBpZiBtOgogICAgICAgIHJldHVybiAnaHR0cHM6Ly9kcml2ZS5nb29nbG
>> "%B64%" echo UuY29tL3VjP2V4cG9ydD1kb3dubG9hZCZpZD0nICsgbS5ncm91cCgxKQogICAgcHIgPSB1
>> "%B64%" echo cmxwYXJzZSh1cmwpCiAgICBpZiAnZHJpdmUuZ29vZ2xlLmNvbScgaW4gcHIubmV0bG9jOg
>> "%B64%" echo ogICAgICAgIHFzID0gcGFyc2VfcXMocHIucXVlcnkpCiAgICAgICAgaWYgcXMuZ2V0KCdp
>> "%B64%" echo ZCcpOgogICAgICAgICAgICByZXR1cm4gJ2h0dHBzOi8vZHJpdmUuZ29vZ2xlLmNvbS91Yz
>> "%B64%" echo 9leHBvcnQ9ZG93bmxvYWQmaWQ9JyArIHFzWydpZCddWzBdCiAgICByZXR1cm4gdXJsCgoK
>> "%B64%" echo ZGVmIGRvd25sb2FkKHVybCwgZGVzdCwgbWluX2J5dGVzPTgwMCk6CiAgICBkZXN0ID0gUG
>> "%B64%" echo F0aChkZXN0KQogICAgZGVzdC5wYXJlbnQubWtkaXIocGFyZW50cz1UcnVlLCBleGlzdF9v
>> "%B64%" echo az1UcnVlKQogICAgaWYgZGVzdC5leGlzdHMoKSBhbmQgZGVzdC5zdGF0KCkuc3Rfc2l6ZS
>> "%B64%" echo A+IG1pbl9ieXRlczoKICAgICAgICByZXR1cm4gVHJ1ZQogICAgdHJ5OgogICAgICAgIHUg
>> "%B64%" echo PSBnb29nbGVfZHJpdmVfZGlyZWN0KHVybCkKICAgICAgICBkYXRhLCBjdHlwZSA9IGZldG
>> "%B64%" echo NoKHUsIHRpbWVvdXQ9OTApCiAgICAgICAgIyBTbWFsbCBIVE1MIGNvbmZpcm1hdGlvbiBw
>> "%B64%" echo YWdlcyBzaG91bGQgbm90IGJlIHRyZWF0ZWQgYXMgcGFwZXJzLgogICAgICAgIGlmIGxlbi
>> "%B64%" echo hkYXRhKSA8IG1pbl9ieXRlczoKICAgICAgICAgICAgbG9nKGYnU0tJUCBzbWFsbCBkb3du
>> "%B64%" echo bG9hZDoge3VybH0nKQogICAgICAgICAgICByZXR1cm4gRmFsc2UKICAgICAgICBoZWFkID
>> "%B64%" echo 0gZGF0YVs6NTBdLmxvd2VyKCkKICAgICAgICAjIEFsbG93IHppcC9wZGY7IHJlamVjdCBv
>> "%B64%" echo YnZpb3VzIEhUTUwgdW5sZXNzIGV4dGVuc2lvbiBzYXlzIHppcC9wZGYgaW1wb3NzaWJsZS
>> "%B64%" echo 4KICAgICAgICBpZiBoZWFkLnN0YXJ0c3dpdGgoYic8IWRvY3R5cGUgaHRtbCcpIG9yIGhl
>> "%B64%" echo YWQuc3RhcnRzd2l0aChiJzxodG1sJyk6CiAgICAgICAgICAgIGxvZyhmJ1NLSVAgaHRtbC
>> "%B64%" echo BwYWdlIGluc3RlYWQgb2YgZmlsZToge3VybH0nKQogICAgICAgICAgICByZXR1cm4gRmFs
>> "%B64%" echo c2UKICAgICAgICBkZXN0LndyaXRlX2J5dGVzKGRhdGEpCiAgICAgICAgbG9nKGYnRE9XTk
>> "%B64%" echo xPQURFRDoge2Rlc3R9JykKICAgICAgICByZXR1cm4gVHJ1ZQogICAgZXhjZXB0IEV4Y2Vw
>> "%B64%" echo dGlvbiBhcyBlOgogICAgICAgIGxvZyhmJ0ZBSUxFRCBkb3dubG9hZCB7dXJsfToge2V9Jy
>> "%B64%" echo kKICAgICAgICByZXR1cm4gRmFsc2UKCgpkZWYgZ3Vlc3NfeWVhcihzKToKICAgIG0gPSBy
>> "%B64%" echo ZS5zZWFyY2gocicoMjBcZHsyfSknLCBzIG9yICcnKQogICAgcmV0dXJuIG0uZ3JvdXAoMS
>> "%B64%" echo kgaWYgbSBhbmQgbS5ncm91cCgxKSBpbiBZRUFSUyBlbHNlIE5vbmUKCgpkZWYgd3JpdGVf
>> "%B64%" echo YW5zd2VyX3BsYWNlaG9sZGVyKGZvbGRlciwgZXhhbSwgeWVhciwgcGFwZXIsIHNvdXJjZT
>> "%B64%" echo 0nJyk6CiAgICBmb2xkZXIgPSBQYXRoKGZvbGRlcik7IGZvbGRlci5ta2RpcihwYXJlbnRz
>> "%B64%" echo PVRydWUsIGV4aXN0X29rPVRydWUpCiAgICBhbnMgPSBmb2xkZXIgLyAnQW5zd2VyX0tleS
>> "%B64%" echo 50eHQnCiAgICBpZiBub3QgYW5zLmV4aXN0cygpOgogICAgICAgIGFucy53cml0ZV90ZXh0
>> "%B64%" echo KAogICAgICAgICAgICBmJ0V4YW06IHtleGFtfVxuWWVhcjoge3llYXJ9XG5QYXBlci9TZX
>> "%B64%" echo Q6IHtwYXBlcn1cblxuJwogICAgICAgICAgICAnU2VwYXJhdGUgYW5zd2VyIGZpbGUgY3Jl
>> "%B64%" echo YXRlZCBhcyByZXF1ZXN0ZWQuXG4nCiAgICAgICAgICAgICdJZiBvZmZpY2lhbCBhbnN3ZX
>> "%B64%" echo Iga2V5L21hcmtpbmcgc2NoZW1lIGlzIGRvd25sb2FkZWQgc2VwYXJhdGVseSwgc2F2ZSBp
>> "%B64%" echo dCBpbiB0aGlzIGZvbGRlciBhcyBBbnN3ZXJfS2V5LnBkZi5cbicKICAgICAgICAgICAgZi
>> "%B64%" echo dTb3VyY2U6IHtzb3VyY2V9XG4nLCBlbmNvZGluZz0ndXRmLTgnKQoKCmRlZiB1bnppcF9j
>> "%B64%" echo YnNlX2lmX25lZWRlZChwYXRoLCBmb2xkZXIpOgogICAgcGF0aCA9IFBhdGgocGF0aCkKIC
>> "%B64%" echo AgIGlmIHBhdGguc3VmZml4Lmxvd2VyKCkgIT0gJy56aXAnOgogICAgICAgIHJldHVybgog
>> "%B64%" echo ICAgdHJ5OgogICAgICAgIGV4dHJhY3RfdG8gPSBmb2xkZXIgLyAnRXh0cmFjdGVkX09mZm
>> "%B64%" echo ljaWFsX1pJUCcKICAgICAgICBleHRyYWN0X3RvLm1rZGlyKHBhcmVudHM9VHJ1ZSwgZXhp
>> "%B64%" echo c3Rfb2s9VHJ1ZSkKICAgICAgICB3aXRoIHppcGZpbGUuWmlwRmlsZShwYXRoLCAncicpIG
>> "%B64%" echo FzIHo6CiAgICAgICAgICAgIHouZXh0cmFjdGFsbChleHRyYWN0X3RvKQogICAgICAgIGxv
>> "%B64%" echo ZyhmJ0V4dHJhY3RlZCBvZmZpY2lhbCBaSVA6IHtwYXRoLm5hbWV9JykKICAgIGV4Y2VwdC
>> "%B64%" echo BFeGNlcHRpb24gYXMgZToKICAgICAgICBsb2coZidDb3VsZCBub3QgZXh0cmFjdCB7cGF0
>> "%B64%" echo aH06IHtlfScpCgoKZGVmIGJ1aWxkX2Nic2UoKToKICAgIGxvZygnXG4tLS0gQ0JTRSBDbG
>> "%B64%" echo FzcyAxMCBhbmQgMTIgLS0tJykKICAgIHNvdXJjZXMgPSBbCiAgICAgICAgKCdRdWVzdGlv
>> "%B64%" echo biBQYXBlcnMnLCAnaHR0cHM6Ly93d3cuY2JzZS5nb3YuaW4vY2JzZW5ldy9xdWVzdGlvbi
>> "%B64%" echo 1wYXBlci5odG1sJyksCiAgICAgICAgKCdNYXJraW5nIFNjaGVtZXMnLCAnaHR0cHM6Ly93
>> "%B64%" echo d3cuY2JzZS5nb3YuaW4vY2JzZW5ldy9tYXJraW5nLXNjaGVtZS5odG1sJyksCiAgICAgIC
>> "%B64%" echo AgKCdTYW1wbGUgUGFwZXJzJywgJ2h0dHBzOi8vd3d3LmNic2UuZ292LmluL2Nic2VuZXcv
>> "%B64%" echo c2FtcGxlcGFwZXIuaHRtbCcpLAogICAgXQogICAgZG93bmxvYWRlZCA9IDAKICAgIHNlZW
>> "%B64%" echo 4gPSBzZXQoKQogICAgZm9yIHNvdXJjZV9uYW1lLCBwYWdlIGluIHNvdXJjZXM6CiAgICAg
>> "%B64%" echo ICAgZm9yIHVybCwgdGV4dCBpbiBwYWdlX2xpbmtzKHBhZ2UpOgogICAgICAgICAgICBrZX
>> "%B64%" echo kgPSAodXJsLCBzb3VyY2VfbmFtZSkKICAgICAgICAgICAgaWYga2V5IGluIHNlZW46CiAg
>> "%B64%" echo ICAgICAgICAgICAgICBjb250aW51ZQogICAgICAgICAgICBzZWVuLmFkZChrZXkpCiAgIC
>> "%B64%" echo AgICAgICAgIGNvbWJpbmVkID0gKHVybCArICcgJyArIHRleHQpCiAgICAgICAgICAgIHll
>> "%B64%" echo YXIgPSBndWVzc195ZWFyKGNvbWJpbmVkKQogICAgICAgICAgICBpZiBub3QgeWVhciBvci
>> "%B64%" echo Bub3QgbG9va3NfcGRmX29yX3ppcCh1cmwsIHRleHQpOgogICAgICAgICAgICAgICAgY29u
>> "%B64%" echo dGludWUKICAgICAgICAgICAgbG93ID0gY29tYmluZWQubG93ZXIoKQogICAgICAgICAgIC
>> "%B64%" echo BjbHMgPSBOb25lCiAgICAgICAgICAgIGlmIHJlLnNlYXJjaChyJy8oeGlpfDEyKSgvfF98
>> "%B64%" echo LXxcYiknLCBsb3cpIG9yICdjbGFzcyB4aWknIGluIGxvdyBvciAnY2xhc3MgMTInIGluIG
>> "%B64%" echo xvdzoKICAgICAgICAgICAgICAgIGNscyA9ICdDbGFzc18xMicKICAgICAgICAgICAgZWxp
>> "%B64%" echo ZiByZS5zZWFyY2gocicvKHh8MTApKC98X3wtfFxiKScsIGxvdykgb3IgJ2NsYXNzIHggJy
>> "%B64%" echo BpbiBsb3cgb3IgJ2NsYXNzIHgsJyBpbiBsb3cgb3IgJ2NsYXNzIDEwJyBpbiBsb3c6CiAg
>> "%B64%" echo ICAgICAgICAgICAgICBjbHMgPSAnQ2xhc3NfMTAnCiAgICAgICAgICAgIGVsc2U6CiAgIC
>> "%B64%" echo AgICAgICAgICAgICAjIENCU0Ugb2ZmaWNpYWwgZmlsZW5hbWVzIG9mdGVuIGNvbnRhaW4g
>> "%B64%" echo L1gvIG9yIC9YSUkvIGluIFVSTDsgaWYgbm90LCBrZWVwIGluIHVuc29ydGVkLgogICAgIC
>> "%B64%" echo AgICAgICAgICAgY2xzID0gJ1Vuc29ydGVkX0NsYXNzMTBfMTInCiAgICAgICAgICAgIHRp
>> "%B64%" echo dGxlID0gc2FmZV9uYW1lKHRleHQgb3IgUGF0aCh1cmxwYXJzZSh1cmwpLnBhdGgpLm5hbW
>> "%B64%" echo Ugb3IgZidDQlNFX3t5ZWFyfScpCiAgICAgICAgICAgIGZvbGRlciA9IE9VVCAvICcwMl9D
>> "%B64%" echo QlNFX0NsYXNzMTBfMTInIC8geWVhciAvIGNscyAvIHRpdGxlCiAgICAgICAgICAgIGV4dC
>> "%B64%" echo A9ICcuemlwJyBpZiAnLnppcCcgaW4gdXJsLmxvd2VyKCkgZWxzZSAnLnBkZicKICAgICAg
>> "%B64%" echo ICAgICAgZm5hbWUgPSAnUXVlc3Rpb25fUGFwZXInICsgZXh0IGlmIHNvdXJjZV9uYW1lIC
>> "%B64%" echo E9ICdNYXJraW5nIFNjaGVtZXMnIGVsc2UgJ0Fuc3dlcl9LZXknICsgZXh0CiAgICAgICAg
>> "%B64%" echo ICAgIGlmIGRvd25sb2FkKHVybCwgZm9sZGVyIC8gZm5hbWUpOgogICAgICAgICAgICAgIC
>> "%B64%" echo AgZG93bmxvYWRlZCArPSAxCiAgICAgICAgICAgICAgICB3cml0ZV9hbnN3ZXJfcGxhY2Vo
>> "%B64%" echo b2xkZXIoZm9sZGVyLCAnQ0JTRSAnICsgY2xzLnJlcGxhY2UoJ18nLCcgJyksIHllYXIsIH
>> "%B64%" echo RpdGxlLCB1cmwpCiAgICAgICAgICAgICAgICB1bnppcF9jYnNlX2lmX25lZWRlZChmb2xk
>> "%B64%" echo ZXIgLyBmbmFtZSwgZm9sZGVyKQogICAgaWYgZG93bmxvYWRlZCA9PSAwOgogICAgICAgIG
>> "%B64%" echo 5vdGUgPSBPVVQgLyAnMDJfQ0JTRV9DbGFzczEwXzEyJyAvICdDQlNFX0RPV05MT0FEX05P
>> "%B64%" echo VEUudHh0JwogICAgICAgIG5vdGUucGFyZW50Lm1rZGlyKHBhcmVudHM9VHJ1ZSwgZXhpc3
>> "%B64%" echo Rfb2s9VHJ1ZSkKICAgICAgICBub3RlLndyaXRlX3RleHQoJ05vIENCU0UgUERGL1pJUCB3
>> "%B64%" echo YXMgZG93bmxvYWRlZCBhdXRvbWF0aWNhbGx5LiBDaGVjayBpbnRlcm5ldCBhY2Nlc3Mgb3
>> "%B64%" echo IgQ0JTRSB3ZWJzaXRlIGJsb2NraW5nLlxuT2ZmaWNpYWwgcGFnZSB1c2VkOiBodHRwczov
>> "%B64%" echo L3d3dy5jYnNlLmdvdi5pbi9jYnNlbmV3L3F1ZXN0aW9uLXBhcGVyLmh0bWxcbicsIGVuY2
>> "%B64%" echo 9kaW5nPSd1dGYtOCcpCiAgICBsb2coZidDQlNFIGZpbGVzIGRvd25sb2FkZWQ6IHtkb3du
>> "%B64%" echo bG9hZGVkfScpCgoKZGVmIGJ1aWxkX2plZV9tYWluKCk6CiAgICBsb2coJ1xuLS0tIEpFRS
>> "%B64%" echo BNYWluIC0tLScpCiAgICBwYWdlcyA9IFsKICAgICAgICAnaHR0cHM6Ly93d3cubWF0aG9u
>> "%B64%" echo Z28uY29tL2lpdC1qZWUvamVlLW1haW4tcHJldmlvdXMteWVhci1xdWVzdGlvbi1wYXBlci
>> "%B64%" echo csCiAgICAgICAgJ2h0dHBzOi8vamVlbWFpbi5udGEubmljLmluL2RvY3VtZW50LWNhdGVn
>> "%B64%" echo b3J5L2FyY2hpdmUvJywKICAgIF0KICAgICMgQWxzbyB0cnkgTlRBIGFyY2hpdmUgcGFnaW
>> "%B64%" echo 5hdGlvbi4KICAgIHBhZ2VzICs9IFtmJ2h0dHBzOi8vamVlbWFpbi5udGEubmljLmluL2Rv
>> "%B64%" echo Y3VtZW50LWNhdGVnb3J5L2FyY2hpdmUvcGFnZS97aX0vJyBmb3IgaSBpbiByYW5nZSgyLC
>> "%B64%" echo AxNildCiAgICBkb3dubG9hZGVkID0gMAogICAgc2VlbiA9IHNldCgpCiAgICBmb3IgcGFn
>> "%B64%" echo ZSBpbiBwYWdlczoKICAgICAgICBsaW5rcyA9IHBhZ2VfbGlua3MocGFnZSkKICAgICAgIC
>> "%B64%" echo B0aW1lLnNsZWVwKDAuNCkKICAgICAgICBmb3IgdXJsLCB0ZXh0IGluIGxpbmtzOgogICAg
>> "%B64%" echo ICAgICAgICBpZiB1cmwgaW4gc2VlbjoKICAgICAgICAgICAgICAgIGNvbnRpbnVlCiAgIC
>> "%B64%" echo AgICAgICAgIHNlZW4uYWRkKHVybCkKICAgICAgICAgICAgY29tYmluZWQgPSAodXJsICsg
>> "%B64%" echo JyAnICsgdGV4dCkKICAgICAgICAgICAgeWVhciA9IGd1ZXNzX3llYXIoY29tYmluZWQpCi
>> "%B64%" echo AgICAgICAgICAgIGlmIG5vdCB5ZWFyIG9yIG5vdCBsb29rc19wZGZfb3JfemlwKHVybCwg
>> "%B64%" echo dGV4dCk6CiAgICAgICAgICAgICAgICBjb250aW51ZQogICAgICAgICAgICBsb3cgPSBjb2
>> "%B64%" echo 1iaW5lZC5sb3dlcigpCiAgICAgICAgICAgIGlmIGFueShiYWQgaW4gbG93IGZvciBiYWQg
>> "%B64%" echo aW4gWydtb2NrLXRlc3QnLCAnbW9ja190ZXN0JywgJ3Rlc3Qtc2VyaWVzJywgJ2NoYXB0ZX
>> "%B64%" echo J3aXNlJywgJ2NoYXB0ZXItd2lzZScsICdzeWxsYWJ1cyddKToKICAgICAgICAgICAgICAg
>> "%B64%" echo IGNvbnRpbnVlCiAgICAgICAgICAgIHRpdGxlID0gc2FmZV9uYW1lKHRleHQgb3IgUGF0aC
>> "%B64%" echo h1cmxwYXJzZSh1cmwpLnBhdGgpLnN0ZW0gb3IgZidKRUVfTWFpbl97eWVhcn1fUGFwZXIn
>> "%B64%" echo KQogICAgICAgICAgICBpZiB0aXRsZS5sb3dlcigpIGluIFsnZG93bmxvYWQnLCAnZG93bm
>> "%B64%" echo xvYWRfcGRmJywgJ3BkZicsICdmaWxlJ106CiAgICAgICAgICAgICAgICB0aXRsZSA9IHNh
>> "%B64%" echo ZmVfbmFtZShQYXRoKHVybHBhcnNlKHVybCkucGF0aCkuc3RlbSBvciBmJ0pFRV9NYWluX3
>> "%B64%" echo t5ZWFyfV9QYXBlcicpCiAgICAgICAgICAgIGZvbGRlciA9IE9VVCAvICcwMV9KRUVfTWFp
>> "%B64%" echo bicgLyB5ZWFyIC8gdGl0bGUKICAgICAgICAgICAgb2sgPSBkb3dubG9hZCh1cmwsIGZvbG
>> "%B64%" echo RlciAvICdRdWVzdGlvbl9QYXBlci5wZGYnKQogICAgICAgICAgICBpZiBvazoKICAgICAg
>> "%B64%" echo ICAgICAgICAgIGRvd25sb2FkZWQgKz0gMQogICAgICAgICAgICAgICAgd3JpdGVfYW5zd2
>> "%B64%" echo VyX3BsYWNlaG9sZGVyKGZvbGRlciwgJ0pFRSBNYWluJywgeWVhciwgdGl0bGUsIHVybCkK
>> "%B64%" echo ICAgIGlmIGRvd25sb2FkZWQgPT0gMDoKICAgICAgICBub3RlID0gT1VUIC8gJzAxX0pFRV
>> "%B64%" echo 9NYWluJyAvICdKRUVfTUFJTl9ET1dOTE9BRF9OT1RFLnR4dCcKICAgICAgICBub3RlLnBh
>> "%B64%" echo cmVudC5ta2RpcihwYXJlbnRzPVRydWUsIGV4aXN0X29rPVRydWUpCiAgICAgICAgbm90ZS
>> "%B64%" echo 53cml0ZV90ZXh0KAogICAgICAgICAgICAnTm8gZGlyZWN0IEpFRSBNYWluIFBERiB3YXMg
>> "%B64%" echo ZG93bmxvYWRlZCBhdXRvbWF0aWNhbGx5LlxuJwogICAgICAgICAgICAnUmVhc29uOiBtYW
>> "%B64%" echo 55IEpFRSBNYWluIGxpbmtzIHVzZSBKYXZhU2NyaXB0L3JlZGlyZWN0ZWQgR29vZ2xlIERy
>> "%B64%" echo aXZlIHBhZ2VzLCB3aGljaCBhIHNpbXBsZSBvZmZsaW5lLXNhZmUgc2NyaXB0IG1heSBub3
>> "%B64%" echo QgYWNjZXNzLlxuJwogICAgICAgICAgICAnWW91IGNhbiBzdGlsbCB1c2UgdGhpcyBmb2xk
>> "%B64%" echo ZXIgc3RydWN0dXJlIGFuZCBwbGFjZSBQREZzIG1hbnVhbGx5IGFzIFF1ZXN0aW9uX1BhcG
>> "%B64%" echo VyLnBkZiB3aXRoIEFuc3dlcl9LZXkucGRmL3R4dC5cbicKICAgICAgICAgICAgJ1BhZ2Vz
>> "%B64%" echo IGNoZWNrZWQ6IE1hdGhvbkdvIFBZUSBwYWdlIGFuZCBOVEEgSkVFIE1haW4gYXJjaGl2ZS
>> "%B64%" echo 5cbicsIGVuY29kaW5nPSd1dGYtOCcpCiAgICBsb2coZidKRUUgTWFpbiBmaWxlcyBkb3du
>> "%B64%" echo bG9hZGVkOiB7ZG93bmxvYWRlZH0nKQoKCmRlZiBjcmVhdGVfc3VtbWFyeV96aXAoKToKIC
>> "%B64%" echo AgIHFwcyA9IGxpc3QoT1VULnJnbG9iKCdRdWVzdGlvbl9QYXBlci4qJykpCiAgICBhbnN3
>> "%B64%" echo ZXJzID0gbGlzdChPVVQucmdsb2IoJ0Fuc3dlcl9LZXkuKicpKQogICAgc3VtbWFyeSA9IE
>> "%B64%" echo 9VVCAvICdTVU1NQVJZLnR4dCcKICAgIHN1bW1hcnkud3JpdGVfdGV4dCgKICAgICAgICAn
>> "%B64%" echo UFlRIEJ1aWxkZXIgVjUgT3V0cHV0XG4nICsgJz0nKjUwICsgJ1xuJwogICAgICAgIGYnUX
>> "%B64%" echo Vlc3Rpb24gcGFwZXIgZmlsZXM6IHtsZW4ocXBzKX1cbicKICAgICAgICBmJ1NlcGFyYXRl
>> "%B64%" echo IGFuc3dlciBmaWxlczoge2xlbihhbnN3ZXJzKX1cblxuJwogICAgICAgICdPcGVuIEJVSU
>> "%B64%" echo xEX0xPRy50eHQgdG8gc2VlIGV4YWN0bHkgd2hhdCBkb3dubG9hZGVkIG9yIGZhaWxlZC5c
>> "%B64%" echo bicKICAgICAgICAnRm9sZGVycyBhcmUgYXJyYW5nZWQgZm9yIHdlYnNpdGUvYXBwIHVzZS
>> "%B64%" echo 5cbicsIGVuY29kaW5nPSd1dGYtOCcpCiAgICB6cGF0aCA9IERFU0tUT1AgLyAnUFlRX0JV
>> "%B64%" echo SUxERVJfT1VUUFVULnppcCcKICAgIHRyeToKICAgICAgICBpZiB6cGF0aC5leGlzdHMoKT
>> "%B64%" echo oKICAgICAgICAgICAgenBhdGgudW5saW5rKCkKICAgICAgICB3aXRoIHppcGZpbGUuWmlw
>> "%B64%" echo RmlsZSh6cGF0aCwgJ3cnLCB6aXBmaWxlLlpJUF9ERUZMQVRFRCkgYXMgejoKICAgICAgIC
>> "%B64%" echo AgICAgZm9yIHAgaW4gT1VULnJnbG9iKCcqJyk6CiAgICAgICAgICAgICAgICBpZiBwLmlz
>> "%B64%" echo X2ZpbGUoKToKICAgICAgICAgICAgICAgICAgICB6LndyaXRlKHAsIHAucmVsYXRpdmVfdG
>> "%B64%" echo 8oT1VULnBhcmVudCkpCiAgICAgICAgbG9nKGYnWklQIGNyZWF0ZWQ6IHt6cGF0aH0nKQog
>> "%B64%" echo ICAgZXhjZXB0IEV4Y2VwdGlvbiBhcyBlOgogICAgICAgIGxvZyhmJ1pJUCBjcmVhdGlvbi
>> "%B64%" echo BmYWlsZWQ6IHtlfScpCgoKaWYgX19uYW1lX18gPT0gJ19fbWFpbl9fJzoKICAgIGxvZyhm
>> "%B64%" echo J091dHB1dCBmb2xkZXI6IHtPVVR9JykKICAgIHRyeToKICAgICAgICBidWlsZF9jYnNlKC
>> "%B64%" echo kKICAgICAgICBidWlsZF9qZWVfbWFpbigpCiAgICBleGNlcHQgRXhjZXB0aW9uOgogICAg
>> "%B64%" echo ICAgIGxvZygnRkFUQUwgRVJST1I6JykKICAgICAgICBsb2codHJhY2ViYWNrLmZvcm1hdF
>> "%B64%" echo 9leGMoKSkKICAgIGNyZWF0ZV9zdW1tYXJ5X3ppcCgpCiAgICBsb2coJ1xuRE9ORS4gT3Bl
>> "%B64%" echo biBEZXNrdG9wXFxQWVFfQlVJTERFUl9PVVRQVVQnKQo=
certutil -f -decode "%B64%" "%PYFILE%" >nul 2>nul
if not exist "%PYFILE%" (
  echo ERROR: Python file could not be created.
  echo Open folder: %OUT%
  pause
  exit /b 1
)
where python >nul 2>nul
if %errorlevel%==0 (
  set "PYCMD=python"
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    set "PYCMD=py"
  ) else (
    echo Python not found. Please install Python from python.org and tick Add Python to PATH.
    echo Output folder: %OUT%
    pause
    exit /b 1
  )
)
echo Using Python command: %PYCMD%
echo Output folder: %OUT%
echo.
%PYCMD% "%PYFILE%"
echo.
echo Finished. Open this folder:
echo %OUT%
echo.
echo A ZIP will also be created on Desktop: PYQ_BUILDER_OUTPUT.zip
pause
