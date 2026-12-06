
module.exports = {
    command: 'مصري',
    aliases: ['قبولالكل'],
    category: 'اوامـࢪ الـجـࢪوبـات',
    description: 'قبول طلبات المصريين فقط',
    groupOnly: true,
    adminOnly: true,
    ownerOnly: true,

    async handler(sock, message, args, context = {}) {

        const chatId = context.chatId || message.key.remoteJid;

        try {

            const requests = await sock.groupRequestParticipantsList(chatId);

            if (!requests || requests.length === 0) {
                await sock.sendMessage(chatId, {
                    text: "مفيش طلبات انضمام حاليا 👀"
                }, { quoted: message });
                return;
            }

            // التحقق من أرقام الموبايل المصرية فقط
            const egyptians = requests.filter(r => {

                if (!r.jid || !r.jid.endsWith('@s.whatsapp.net')) {
                    return false;
                }

                const number = r.jid.split('@')[0];

                // كود مصر 20 + رقم موبايل مصري
                return /^201[0125]\d{8}$/.test(number);
            });

            if (egyptians.length === 0) {
                await sock.sendMessage(chatId, {
                    text: "مفيش طلبات انضمام من أرقام مصرية 🇪🇬"
                }, { quoted: message });
                return;
            }

            const users = egyptians.map(r => r.jid);

            await sock.groupRequestParticipantsUpdate(
                chatId,
                users,
                "approve"
            );

            await sock.sendMessage(chatId, {
                text: `تم قبول ${users.length} طلب مصري فقط 🇪🇬✅`
            }, { quoted: message });

        } catch (err) {
            console.log(err);

            await sock.sendMessage(chatId, {
                text: "حصل خطأ في قبول الطلبات 🙂"
            }, { quoted: message });
        }
    }
};
