
module.exports = {
    command: 'قبول_المصري',
    aliases: ['قبولالكل'],
    category: 'اوامـࢪ الـجـࢪوبـات',
    description: 'قبول طلبات انضمام المصريين فقط',
    groupOnly: true,
    adminOnly: true,
    ownerOnly: true,

    async handler(sock, message, args, context = {}) {

        const chatId = context.chatId || message.key.remoteJid;

        try {

            const requests = await sock.groupRequestParticipantsList(chatId);

            if (!requests || requests.length === 0) {
                await sock.sendMessage(chatId,{
                    text: "مفيش طلبات انضمام حاليا 👀"
                },{quoted:message})
                return;
            }

            // استخراج طلبات المصريين فقط
            const egyptians = requests.filter(r => {
                const number = r.jid.split('@')[0];
                return number.startsWith('20');
            });

            if (egyptians.length === 0) {
                await sock.sendMessage(chatId,{
                    text: "مفيش طلبات انضمام من أرقام مصرية 🇪🇬"
                },{quoted:message})
                return;
            }

            const users = egyptians.map(r => r.jid);

            await sock.groupRequestParticipantsUpdate(
                chatId,
                users,
                "approve"
            );

            await sock.sendMessage(chatId,{
                text: `تم قبول ${users.length} طلب انضمام مصري 🇪🇬✅`
            },{quoted:message})

        } catch(err){
            console.log(err)

            await sock.sendMessage(chatId,{
                text: "حصل خطأ في قبول الطلبات 🙂"
            },{quoted:message})
        }

    }
};
                    
