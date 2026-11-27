import supabase from './db-client.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    if(req.method==='GET'){
      const { type } = req.query;
      if(type==='badges'){
        const { data } = await supabase.from('kids_badges').select('*').order('rarity');
        return res.status(200).json(data);
      }
      if(type==='missions'){
        const { data } = await supabase.from('kids_missions').select('*');
        return res.status(200).json(data);
      }
      const { data } = await supabase.from('kids_quizzes').select('*');
      return res.status(200).json(data);
    }
    if(req.method==='POST'){
      const { quiz_id, answer_index, user_id } = req.body;
      const { data: quiz } = await supabase.from('kids_quizzes').select('*').eq('id', quiz_id).single();
      const correct = quiz.correct_index === answer_index;
      return res.status(200).json({ correct, explanation: quiz.explanation, points: correct? quiz.points:0 });
    }
  }catch(err){ res.status(500).json({error:err.message}); }
}
