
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
    res.setHeader("Access-Control-Allow-Methods", "PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
}

export default async function handler(req, res) {
    configurarCORS(req, res);

    if (req.method === "OPTIONS") {
        return res.status(204).end();
    }

    try {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                erro: "Token de autenticação não informado."
            });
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

        const { data: usuario, error: erroAuth } =
            await supabase.auth.getUser(token);

        if (erroAuth || !usuario.user) {
            return res.status(401).json({
                erro: "Usuário não autenticado."
            });
        }

        const id = req.query.id;

        if (!id) {
            return res.status(400).json({
                erro: "ID da tarefa não informado."
            });
        }

        if (req.method === "PATCH") {
            const camposPermitidos = [
                "titulo",
                "descricao",
                "prioridade",
                "data_limite",
                "status"
            ];

            const dadosAtualizados = {};

            for (const campo of camposPermitidos) {
                if (
                    Object.prototype.hasOwnProperty.call(
                        req.body || {},
                        campo
                    )
                ) {
                    dadosAtualizados[campo] = req.body[campo];
                }
            }

            if (Object.keys(dadosAtualizados).length === 0) {
                return res.status(400).json({
                    erro: "Nenhum campo válido foi informado."
                });
            }

            if (
                Object.hasOwn(dadosAtualizados, "titulo") &&
                (
                    typeof dadosAtualizados.titulo !== "string" ||
                    !dadosAtualizados.titulo.trim()
                )
            ) {
                return res.status(400).json({
                    erro: "O título não pode ficar vazio."
                });
            }

            if (typeof dadosAtualizados.titulo === "string") {
                dadosAtualizados.titulo = dadosAtualizados.titulo.trim();
            }

            const { data, error } = await supabase
                .from("tarefas")
                .update(dadosAtualizados)
                .eq("id", id)
                .select()
                .single();

            if (error) throw error;

            return res.status(200).json(data);
        }

        if (req.method === "DELETE") {
            const { data, error } = await supabase
                .from("tarefas")
                .delete()
                .eq("id", id)
                .select()
                .single();

            if (error) throw error;

            return res.status(200).json({
                mensagem: "Tarefa excluída com sucesso.",
                tarefa: data
            });
        }

        res.setHeader("Allow", "PATCH, DELETE, OPTIONS");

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
