const Imap  = require('imap');
const config = require(__dirname+'/../config.json');
const fs = require("fs");
const { simpleParser } = require("mailparser");
const promisify = require('util').promisify;

const control = {
    imap: {
        user: config.mail_login,
        password: config.mail_pass,
        host: 'imap.yandex.ru',
        port: 993,
        tls: true,
        authTimeout: 3000
    }
};
const imapConfig = {
    user: config.mail_login,
    password: config.mail_pass,
    host: 'imap.yandex.ru',
    port: 993,
    tls: true,
};
const sender = "ugms27@yandex.ru";
const options = {
    skipTextToHtml: true
};

async function getEmails () {
    const mails = [];
    const imap = new Imap(imapConfig);

    const openBox = promisify(imap.openBox.bind(imap));
    imap.once('ready', () => {
        openBox('UGMS', true,() => {
            imap.search(['UNSEEN', ['SINCE', new Date()]], (err, results) => {
                const f = imap.fetch(results, {bodies: ''});
                f.on('message', msg => {
                    msg.on('body', stream => {
                        simpleParser(stream, async (err, parsed) => {
                            const {from, subject, textAsHtml, text} = parsed;
                            mails.push(parsed);
                            console.log(parsed);
                        });
                    });
                    msg.once('attributes', attrs => {
                        const {uid} = attrs;
                        imap.addFlags(uid, ['\\Seen'], () => {
                            // Mark the email as read after reading it
                            console.log('Marked as read!');
                        });
                    });
                });
                f.once('error', ex => {
                    return Promise.reject(ex);
                });
                f.once('end', () => {
                    console.log('Done fetching all messages!');
                    imap.end();
                });
            });
        })
            .then(()=>{
                return mails;
            })
            .catch(err => {
                return err;
            })
    });
    imap.connect();
    return mails;
}

module.exports = {
    getEmails
};


