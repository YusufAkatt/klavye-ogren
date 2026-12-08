; Klavye Öğren - Günlük hayat yazım ölçer kurulumu (Inno Setup 6, ücretsiz)
; Yönetici izni istemez; kullanıcının kendi klasörüne kurulur.
; Derleme: iscc /DSurum=1.0.0 kurulum.iss   (dist\KlavyeGunluk.exe hazır olmalı)

#ifndef Surum
  #define Surum "0.0.0"
#endif
#define Ad "Klavye Öğren Günlük"
#define Exe "KlavyeGunluk.exe"
#define RunDeger "KlavyeOgrenGunluk"

[Setup]
AppId={{6B7C1E52-4D7A-4C1B-9E3F-1A2B3C4D5E6F}
AppName={#Ad}
AppVersion={#Surum}
AppVerName={#Ad} {#Surum}
AppPublisher=Klavye Öğren
AppPublisherURL=https://yusufakatt.github.io/klavye-ogren/
AppSupportURL=https://github.com/YusufAkatt/klavye-ogren
DefaultDirName={localappdata}\Programs\KlavyeOgren
DefaultGroupName={#Ad}
DisableProgramGroupPage=yes
DisableDirPage=yes
PrivilegesRequired=lowest
OutputDir=..\dist
OutputBaseFilename=KlavyeGunluk-Kurulum
SetupIconFile=simge.ico
UninstallDisplayIcon={app}\{#Exe}
UninstallDisplayName={#Ad}
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
CloseApplications=force
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"

[Tasks]
Name: "otomatik"; Description: "Windows açılınca otomatik başlat (önerilir)"; GroupDescription: "Başlatma:"
Name: "masaustu"; Description: "Masaüstüne kısayol koy"; GroupDescription: "Kısayollar:"; Flags: unchecked

[Files]
Source: "..\dist\{#Exe}"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{group}\{#Ad}"; Filename: "{app}\{#Exe}"
Name: "{group}\{#Ad} kaldır"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#Ad}"; Filename: "{app}\{#Exe}"; Tasks: masaustu

[Registry]
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "{#RunDeger}"; ValueData: """{app}\{#Exe}"" --arka-plan"; Tasks: otomatik

[Run]
Filename: "{app}\{#Exe}"; Parameters: "--arka-plan"; Description: "Şimdi başlat"; Flags: nowait postinstall

[UninstallRun]
Filename: "{sys}\taskkill.exe"; Parameters: "/f /im {#Exe}"; Flags: runhidden; RunOnceId: "Durdur"

[Code]
procedure KapatCalisani();
var Sonuc: Integer;
begin
  Exec(ExpandConstant('{sys}\taskkill.exe'), '/f /im {#Exe}', '', SW_HIDE, ewWaitUntilTerminated, Sonuc);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
begin
  KapatCalisani();
  Result := '';
end;

procedure CurStepChanged(CurStep: TSetupStep);
begin
  { Güncellemede kutu işaretsizse eski otomatik başlatma kaydını da kaldır }
  if (CurStep = ssPostInstall) and (not WizardIsTaskSelected('otomatik')) then
    RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', '{#RunDeger}');
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
begin
  if CurUninstallStep = usPostUninstall then
    RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', '{#RunDeger}');
end;
