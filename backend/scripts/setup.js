const {randomBytes}=require('node:crypto');
const {existsSync,writeFileSync}=require('node:fs');
if(existsSync('.env')) {
  console.log('.env already exists; no settings changed.');
} else {
  const password='Aa1!'+randomBytes(15).toString('base64url');
  writeFileSync('.env',[
    'HOST=127.0.0.1','PORT=3000','ATTENDANCE_TZ=Asia/Kolkata','DB_PATH=data/attendance.sqlite',
    'JWT_SECRET='+randomBytes(48).toString('hex'),'ADMIN_EMAIL=admin@example.test','ADMIN_PASSWORD='+password,''
  ].join('\n'),{flag:'wx',mode:0o600});
  console.log('Created .env with a unique admin password. Read ADMIN_EMAIL and ADMIN_PASSWORD locally in VS Code.');
}
