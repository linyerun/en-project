# 关于启动apps下面的程序
- package.json中记录的是nest启动脚本，最后怎么执行看nest-cli.json
- "sourceRoot": "apps/server/src"
- "root": "apps/server"
- 根据这个root，我们知道默认如果执行执行 npm run start:dev 则直接执行app/server
- PORT=3001 npm run start:dev -- ai
  - PORT是环境变量设置, -- ai 是往脚本中注入参数: nest start --watch ai
