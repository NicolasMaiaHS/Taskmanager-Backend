
export default function handler(req, res) {
    const origin = req.headers.origin;

    const origensPermitidas = [
        "https://taskmanager-delta-lovat.vercel.app",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ];

    if (origensPermitidas.includes(origin)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
    }

    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Vary", "Origin");

    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }

    if (req.method !== "GET") {
        return res.status(405).json({
            message: "Método não permitido."
        });
    }

    return res.status(200).json({
        message: "TaskFlow API funcionando!",

        rotas: {
            GET: {
                endpoint: "/api/tarefas",
                descricao: "Consultar tarefas do usuário"
            },
            POST: {
                endpoint: "/api/tarefas",
                descricao: "Cadastrar uma nova tarefa"
            },
            PATCH: {
                endpoint: "/api/tarefas/:id",
                descricao: "Atualizar uma tarefa existente"
            },
            DELETE: {
                endpoint: "/api/tarefas/:id",
                descricao: "Excluir uma tarefa"
            }
        }
    });
}
