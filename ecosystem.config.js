module.exports = {
    apps: [
        {
            name: 'notafacil',
            script: 'node_modules/.bin/next',
            args: 'start',
            instances: 1,
            exec_mode: 'fork',
            env: {
                NODE_ENV: 'production',
                PORT: 8002,
            },
        },
    ],
};
