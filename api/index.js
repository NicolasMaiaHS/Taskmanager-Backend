
import { createClient } from "@supabase/supabase-js";

export default async function handler(req, res) {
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

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            erro: "Token de autenticação não informado."
        });
    }

    const token = authHeader.split(" ")[1];

    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            global: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        }
    );

    const { data: usuario, error: erroAuth } =
        await supabase.auth.getUser(token);

    if (erroAuth || !usuario.user) {
        return res.status(401).json({
            erro: "Usuário não autenticado."
        });
    }

    const { data: tarefas, error } = await supabase
        .from("tarefas")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        return res.status(500).json({
            erro: "Erro ao consultar tarefas."
        });
    }

    return res.status(200).json({
        message: "TaskFlow API funcionando!",
        usuario: usuario.user.email,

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
        },

        total_tarefas: tarefas.length,
        tarefas: tarefas
    });
}
