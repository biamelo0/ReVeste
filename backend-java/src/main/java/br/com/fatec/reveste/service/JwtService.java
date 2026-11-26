package br.com.fatec.reveste.service;

import br.com.fatec.reveste.model.Usuario;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

// Implementação manual do RFC 7519 usando javax.crypto nativo do Java e Jackson.
// Decidi fazer assim em vez de puxar biblioteca externa (tipo jjwt/auth0) pra entender
// na prática como funciona a estrutura Header.Payload.Signature e evitar conflito de dependência.
@Service
public class JwtService {

    @Value("${reveste.jwt.secret:reveste_jwt_secret_token_chave_segura_2026_fatec_poo!}")
    private String secret;

    @Value("${reveste.jwt.expiration-ms:86400000}")
    private long expirationMs;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public String gerarToken(Usuario usuario) {
        try {
            long agora = System.currentTimeMillis();
            long expiraEm = agora + expirationMs;

            // 1. Header padrão informando algoritmo HS256
            Map<String, Object> header = new HashMap<>();
            header.put("alg", "HS256");
            header.put("typ", "JWT");

            // 2. Payload com as claims públicas necessárias pro front-end identificar o usuário
            Map<String, Object> payload = new HashMap<>();
            payload.put("sub", usuario.getEmail());
            payload.put("id", usuario.getId());
            payload.put("nome", usuario.getNome());
            payload.put("tipo", usuario.getTipo());
            payload.put("isAdmin", usuario.getIsAdmin());
            payload.put("pontoColeta", usuario.getPontoColeta());
            payload.put("iat", agora / 1000);
            payload.put("exp", expiraEm / 1000);

            String headerJson = objectMapper.writeValueAsString(header);
            String payloadJson = objectMapper.writeValueAsString(payload);

            String headerBase64 = base64UrlEncode(headerJson.getBytes(StandardCharsets.UTF_8));
            String payloadBase64 = base64UrlEncode(payloadJson.getBytes(StandardCharsets.UTF_8));

            String conteudoParaAssinar = headerBase64 + "." + payloadBase64;
            String assinatura = assinarHmacSha256(conteudoParaAssinar, secret);

            return conteudoParaAssinar + "." + assinatura;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar token JWT", e);
        }
    }

    public boolean validarToken(String token) {
        try {
            if (token == null || token.isBlank()) return false;
            if (token.startsWith("Bearer ")) {
                token = token.substring(7).trim();
            }

            String[] partes = token.split("\\.");
            if (partes.length != 3) return false;

            String conteudoParaAssinar = partes[0] + "." + partes[1];
            String assinaturaEsperada = assinarHmacSha256(conteudoParaAssinar, secret);

            // Comparação em tempo constante contra ataques de temporização (timing attack)
            if (!MessageDigest.isEqual(assinaturaEsperada.getBytes(StandardCharsets.UTF_8),
                    partes[2].getBytes(StandardCharsets.UTF_8))) {
                return false;
            }

            byte[] payloadBytes = Base64.getUrlDecoder().decode(partes[1]);
            Map<?, ?> payload = objectMapper.readValue(payloadBytes, Map.class);
            if (payload.containsKey("exp")) {
                long exp = ((Number) payload.get("exp")).longValue();
                long agoraSegundos = System.currentTimeMillis() / 1000;
                if (agoraSegundos > exp) {
                    return false;
                }
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public String extrairEmail(String token) {
        try {
            if (token == null || token.isBlank()) return null;
            if (token.startsWith("Bearer ")) {
                token = token.substring(7).trim();
            }
            String[] partes = token.split("\\.");
            if (partes.length != 3) return null;
            byte[] payloadBytes = Base64.getUrlDecoder().decode(partes[1]);
            Map<?, ?> payload = objectMapper.readValue(payloadBytes, Map.class);
            return (String) payload.get("sub");
        } catch (Exception e) {
            return null;
        }
    }

    // Assinatura digital criptográfica HMAC-SHA256 (RFC 7519)
    private String assinarHmacSha256(String data, String key) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKeySpec = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        mac.init(secretKeySpec);
        byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        return base64UrlEncode(rawHmac);
    }

    private String base64UrlEncode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
