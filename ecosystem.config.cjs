module.exports = {
    apps: [
        {
            name: 'notafacil',
            script: 'node_modules/.bin/next',

            // Cluster mode: usa todos os núcleos da CPU
            exec_mode: 'cluster',
            instances: 'max',

            // Reinício automático
            autorestart: true,
            watch: false,
            max_restarts: 10,
            restart_delay: 3000,
            min_uptime: '10s',

            // Reinicia se ultrapassar 500 MB de RAM
            max_memory_restart: '500M',

            // Logs
            error_file: './logs/pm2-error.log',
            out_file: './logs/pm2-out.log',
            log_date_format: 'YYYY-MM-DD HH:mm:ss',
            merge_logs: true,

            // Desligamento gracioso (aguarda requisições em andamento)
            kill_timeout: 5000,
            wait_ready: true,
            listen_timeout: 10000,

            env: {
                NODE_ENV: 'development',
            },

            env_production: {
                NODE_ENV: 'production',
                PORT: 8002,
            },
        },
    ],
};
