import fs from 'fs';import {NtExecutable,NtExecutableResource,Resource,Data} from 'resedit';
const [,,a,b,icon,version]=process.argv,n=version.split('.').map(Number),exe=NtExecutable.from(fs.readFileSync(a),{ignoreCert:true}),res=NtExecutableResource.from(exe);
const ico=Data.IconFile.from(fs.readFileSync(icon));
const g=Resource.IconGroupEntry.fromEntries(res.entries);Resource.IconGroupEntry.replaceIconsForResource(res.entries,g[0].id,g[0].lang,ico.icons.map(i=>i.data));
const v=Resource.VersionInfo.fromEntries(res.entries)[0],l=v.getAllLanguagesForStringValues()[0];
v.setFileVersion(n[0],n[1],n[2]||0,0,l.lang);v.setProductVersion(n[0],n[1],n[2]||0,0,l.lang);v.setStringValues(l,{FileDescription:'HandeeScreen',ProductName:'HandeeScreen',CompanyName:'Jerónimo Visñovezky',LegalCopyright:'Jerónimo Visñovezky',OriginalFilename:'HandeeScreen.exe',InternalName:'HandeeScreen'});v.outputToResourceEntries(res.entries);
res.outputResource(exe);fs.writeFileSync(b,Buffer.from(exe.generate()));
