# 📖 Como Adicionar Novos Intents

## 🎯 Exemplo Prático: Intent "Perfil Geral"

Acabamos de adicionar um novo intent que responde perguntas gerais sobre o paciente!

---

## ✅ **O QUE FOI FEITO**

### **1. Adicionado Tópico no Topic Classifier**
📄 Arquivo: `js/topic_classifier.js`

```javascript
PERFIL_GERAL: {
  primarias: ['quem é', 'conte sobre', 'fale sobre'],
  secundarias: ['perfil', 'resumo', 'informações', 'dados'],
  contextuais: ['paciente', 'pessoa', 'ela', 'ele'],
  peso: 1.0
}
```

### **2. Criado Novo Intent**
📄 Arquivo: `js/intents/general_profile.js`

```javascript
App.IntentRegistry.register({
  id: "perfil_geral",
  topic: "PERFIL_GERAL",
  templates: [
    ["quem e", "quem é", "conte sobre", "fale sobre"],
    /\bperfil\s+(?:do|da|completo|geral)\b/
  ],
  shorties: [/\bquem\s*e\b/, /\bperfil\b/],
  negativeFilters: ['refersToOtherSubject'],
  answer: (profile) => {
    return profile.texto_narrativo || "Resumo gerado...";
  }
});
```

### **3. Adicionado ao index.html**
```html
<script src="js/intents/general_profile.js"></script>
```

---

## 🧪 **TESTE AGORA!**

Abra o `index.html` e faça estas perguntas:

### ✅ Perguntas que FUNCIONAM:

```
✅ "quem é ela?"
✅ "me fala sobre ela"
✅ "conte sobre o paciente"
✅ "qual o perfil dela?"
✅ "me dá um resumo"
✅ "apresente ela"
✅ "informações gerais"
✅ "dados do paciente"
✅ "historia dela"
```

### 💬 Resposta Esperada:

```
Paciente V.M.S., com 59 anos, mulher, nasceu na Bahia, mas chegou a 
São Paulo há 40 anos, onde se casou e criou seus 3 filhos. Reside em 
casa alugada na comunidade São Remo, junto com seu marido, a filha 
do meio e o neto de 10 anos.
```

---

## 📚 **RECEITA: Como Adicionar QUALQUER Intent**

### **Passo 1: Defina o Tópico** (se ainda não existe)

Edite `js/topic_classifier.js`:

```javascript
const TOPIC_KEYWORDS = {
  // ... existentes
  
  MEU_NOVO_TOPICO: {
    primarias: ['palavra1', 'palavra2', 'frase principal'],
    secundarias: ['sinônimo1', 'variação1'],
    contextuais: ['contexto1', 'palavra relacionada'],
    peso: 1.0  // 0.9 para menos importante, 1.0 para normal
  }
};
```

**Dica**: 
- **Primárias**: Palavras principais (+3 pontos)
- **Secundárias**: Sinônimos/variações (+2 pontos)
- **Contextuais**: Palavras relacionadas (+1 ponto)

---

### **Passo 2: Crie o Arquivo do Intent**

Crie `js/intents/meu_intent.js`:

```javascript
(function (App) {
  const { NLP, Subject } = App;

  App.IntentRegistry.register({
    id: "meu_intent",              // ID único
    topic: "MEU_NOVO_TOPICO",      // Tópico criado no Passo 1
    
    // Templates principais (score +2)
    templates: [
      ["pergunta tipo 1", "pergunta tipo 2"],
      /\bregex pattern\b/,
      () => {
        // Função dinâmica se precisar de pronomes
        const pronomes = Subject.pronounsForPatient();
        return new RegExp("\\bsua regex\\s+com\\s+" + NLP.any(pronomes));
      }
    ],
    
    // Padrões curtos (score +1)
    shorties: [
      /\bpalavra curta\b/
    ],
    
    // Filtros negativos
    negativeFilters: [
      'refersToOtherSubject'  // Ignora se pergunta é sobre terceiros
    ],
    
    // Regras de bônus (opcional)
    bonusRules: [
      {
        pattern: /\bpalavra importante\b/,
        score: 1
      }
    ],
    
    // Função que gera a resposta
    answer: (profile) => {
      if (!profile) return "Perfil não carregado.";
      
      // Suporte v2.0 (novo schema)
      const dado = profile.caminho?.novo || profile.caminho_antigo;
      
      if (!dado) return "Informação não disponível.";
      
      return `Sua resposta aqui: ${dado}`;
    }
  });

})(window.App);
```

---

### **Passo 3: Adicione no index.html**

```html
<!-- Intents (registram-se automaticamente) -->
<script src="js/intents/meu_intent.js"></script>
<script src="js/intents/age.js"></script>
<!-- ... outros ... -->
```

---

## 🎓 **EXEMPLOS DE INTENTS QUE VOCÊ PODE CRIAR**

### **1. Intent: Profissão/Ocupação**

```javascript
// Tópico
PROFISSAO: {
  primarias: ['profissão', 'trabalha', 'ocupação'],
  secundarias: ['emprego', 'trabalho', 'função'],
  contextuais: ['faz', 'atua']
}

// Intent
{
  id: "profissao",
  topic: "PROFISSAO",
  templates: [
    ["qual a profissao", "que trabalho faz", "trabalha com o que"]
  ],
  answer: (profile) => {
    return profile.profissao?.cargo || "Profissão não informada.";
  }
}
```

Perguntas: 
- "qual a profissão dela?"
- "ela trabalha com o que?"
- "que trabalho faz?"

---

### **2. Intent: Medicamentos**

```javascript
// Tópico
MEDICAMENTOS: {
  primarias: ['medicamento', 'remédio', 'toma', 'usa'],
  secundarias: ['medicação', 'tratamento'],
  contextuais: ['comprimido', 'droga', 'farmaco']
}

// Intent
{
  id: "medicamentos",
  topic: "MEDICAMENTOS",
  templates: [
    ["que medicamento", "toma remedio", "usa medicacao"]
  ],
  answer: (profile) => {
    const meds = profile.medicamentos || [];
    if (!meds.length) return "Sem medicamentos registrados.";
    return `Medicamentos: ${meds.join(", ")}.`;
  }
}
```

Perguntas:
- "que medicamento ela toma?"
- "usa algum remédio?"
- "qual a medicação?"

---

### **3. Intent: Alergias**

```javascript
// Tópico
ALERGIAS: {
  primarias: ['alergia', 'alergias', 'alérgico'],
  secundarias: ['sensível', 'reação'],
  contextuais: ['tem', 'possui']
}

// Intent
{
  id: "alergias",
  topic: "ALERGIAS",
  templates: [
    ["tem alergia", "e alergico", "possui alergia"]
  ],
  answer: (profile) => {
    const alergias = profile.alergias || [];
    if (!alergias.length) return "Sem alergias registradas.";
    return `Alergias: ${alergias.join(", ")}.`;
  }
}
```

Perguntas:
- "tem alergia?"
- "é alérgico a algo?"
- "possui alergias?"

---

### **4. Intent: Histórico Médico**

```javascript
// Tópico
HISTORICO_MEDICO: {
  primarias: ['histórico', 'historico', 'doença', 'problema de saúde'],
  secundarias: ['condição', 'diagnóstico', 'patologia'],
  contextuais: ['médico', 'saúde', 'clínico']
}

// Intent
{
  id: "historico_medico",
  topic: "HISTORICO_MEDICO",
  templates: [
    ["historico medico", "tem alguma doenca", "problema de saude"]
  ],
  answer: (profile) => {
    const historico = profile.historico_medico || [];
    if (!historico.length) return "Sem histórico médico registrado.";
    return `Condições: ${historico.join(", ")}.`;
  }
}
```

---

## 🔧 **DICAS PRO**

### **1. Use Pronomes Dinâmicos**

Para adaptar a perguntas sobre "ele" ou "ela":

```javascript
() => {
  const pronomes = Subject.pronounsForPatient();
  return new RegExp("\\bonde\\s+(?:" + NLP.any(pronomes) + ")\\s+mora\\b");
}
```

Isso vai pegar:
- "onde ela mora"
- "onde ele mora"
- "onde você mora"
- "onde V.M.S. mora" (se for o nome do paciente)

---

### **2. Suporte Dual para Schemas**

Sempre suporte v1.0 e v2.0:

```javascript
answer: (profile) => {
  // Tenta novo schema primeiro, depois antigo
  const dado = profile.caminho_novo?.subcampo || profile.caminho_antigo;
  return `Resposta: ${dado}`;
}
```

---

### **3. Regex vs Arrays**

**Use Arrays** para frases completas:
```javascript
["quem é", "quem ela é", "conte sobre"]
// Vira automaticamente: /\b(quem é|quem ela é|conte sobre)\b/
```

**Use Regex** para padrões complexos:
```javascript
/\bidade\s+d[oa]\s+paciente\b/
// Pega: "idade do paciente" e "idade da paciente"
```

---

### **4. Negative Filters**

Use para evitar confusões:

```javascript
negativeFilters: [
  'refersToOtherSubject',  // Ignora "idade do filho"
  'notPatientAge',         // Ignora "idade mínima"
  'notResidence'           // Ignora "endereço de email"
]
```

---

## 🧪 **TESTANDO SEU INTENT**

### **1. Abra o Console (F12)**

```javascript
// Ver se o tópico é identificado
App.TopicClassifier.analyze("sua pergunta aqui")

// Ver qual intent foi ativado
App.IntentRegistry.detectIntents("sua pergunta")

// Ver estatísticas
App.Router.getStats()
```

### **2. Verifique o Score**

Se sua pergunta não funcionar:
```javascript
App.TopicClassifier.classify("sua pergunta")
// Veja o score. Precisa ser >= 1.5
```

Se o score for baixo:
- Adicione mais keywords no tópico
- Adicione mais templates no intent
- Adicione bonusRules

---

## 📊 **ESTRUTURA COMPLETA**

```
1. TOPIC_KEYWORDS (topic_classifier.js)
   └─> Define keywords semânticas
   
2. Intent Registration (seu_intent.js)
   ├─> id: identificador único
   ├─> topic: liga ao tópico acima
   ├─> templates: padrões principais
   ├─> shorties: padrões curtos
   ├─> negativeFilters: o que ignorar
   ├─> bonusRules: bônus de score
   └─> answer: gera a resposta
   
3. Script Tag (index.html)
   └─> Carrega o intent
```

---

## ✅ **CHECKLIST DE NOVO INTENT**

- [ ] Tópico adicionado em `topic_classifier.js`
- [ ] Arquivo criado em `js/intents/nome.js`
- [ ] Script tag adicionado em `index.html`
- [ ] Testado no console com `analyze()`
- [ ] Perguntas de teste funcionam
- [ ] Sem erros de linter
- [ ] Suporte para schema v2.0

---

## 🎉 **PRONTO!**

Agora você sabe como adicionar qualquer tipo de pergunta/resposta no chatbot!

**Teste o novo intent "Perfil Geral":**
```
"quem é ela?"
"me fala sobre o paciente"
"conte sobre ela"
```

---

**Versão**: 2.0.0  
**Data**: 21/10/2025  
**Dificuldade**: ⭐⭐ Fácil (apenas 3 passos!)

