
import { createClient } from "@supabase/supabase-js";

function configurarCORS(req, res) {
    const origem = req.headers.origin;

    const origensPermitidas = [
        "https://taskmanager-delta-lovat.vercel.app",
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ];

    if (origensPermitidas.includes(origem)) {
        res.setHeader("Access-Control-Allow-Origin", origem);
    }

    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
}

function obterCliente(req) {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
        throw new Error("Token de autenticação não informado.");
    }

    const token = authorization.slice(7);

    const supabase = createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            global: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            auth: {
                persistSession: false,
                autoRefreshToken: false,
                detectSessionInUrl: false
            }
        }
    );

    return { supabase, token };
}

export default async function handler(req, res) {
    configurarCORS(req, res);

    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }

    if (!req.headers.authorization?.startsWith("Bearer ")) {
        return res.status(401).json({
            erro: "Token de autenticação não informado."
        });
    }

    


    try {
        const { supabase, token } = obterCliente(req);

        const { data: usuario, error: erroAuth } =
            await supabase.auth.getUser(token);

        if (erroAuth || !usuario.user) {
            return res.status(401).json({
                erro: "Usuário não autenticado."
            });
        }

        if (req.method === "GET") {
            let consulta = supabase
                .from("tarefas")
                .select("*")
                .order("created_at", { ascending: false });

            if (req.query.status) {
                consulta = consulta.eq("status", req.query.status);
            }

            if (req.query.prioridade) {
                consulta = consulta.eq("prioridade", req.query.prioridade);
            }

            const { data, error } = await consulta;

            if (error) throw error;

            return res.status(200).json(data);
        }

        if (req.method === "POST") {
            const { titulo, descricao, prioridade, data_limite } = req.body || {};

            if (!titulo || !titulo.trim()) {
                return res.status(400).json({
                    erro: "O título da tarefa é obrigatório."
                });
            }

            const { data, error } = await supabase
                .from("tarefas")
                .insert({
                    user_id: usuario.user.id,
                    titulo: titulo.trim(),
                    descricao: descricao || "",
                    prioridade: prioridade || "media",
                    data_limite: data_limite || null
                })
                .select()
                .single();

            if (error) throw error;

            return res.status(201).json(data);
        }

        res.setHeader("Allow", "GET, POST, OPTIONS");

        return res.status(405).json({
            erro: "Método não permitido."
        });

    } catch (error) {
        console.error("Erro na API:", error);

        return res.status(500).json({
            erro: "Erro interno ao processar a solicitação."
        });
    }
}
