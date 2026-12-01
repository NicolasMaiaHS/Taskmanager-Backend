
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
            erro: "Método não permitido."
        });
    }

    return res.status(200).json({
        message: "TaskFlow API funcionando!",

        documentacao: {
            GET: {
                endpoint: "/api/tarefas",
                descricao: "Consultar tarefas cadastradas pelo usuário autenticado.",
                resposta: "Lista de tarefas em formato JSON.",
                status: 200
            },

            POST: {
                endpoint: "/api/tarefas",
                descricao: "Cadastrar uma nova tarefa.",
                resposta: "Dados da tarefa criada.",
                status: 201
            },

            PATCH: {
                endpoint: "/api/tarefas/:id",
                descricao: "Atualizar uma tarefa existente.",
                resposta: "Dados da tarefa atualizada.",
                status: 200
            },

            DELETE: {
                endpoint: "/api/tarefas/:id",
                descricao: "Excluir uma tarefa existente.",
                resposta: "Confirmação da exclusão.",
                status: 200
            }
        }
    });
}
