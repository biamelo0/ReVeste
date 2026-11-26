package br.com.fatec.reveste.service;

import br.com.fatec.reveste.dto.UsuarioCadastroDTO;
import br.com.fatec.reveste.dto.UsuarioLoginDTO;
import br.com.fatec.reveste.dto.UsuarioResponseDTO;
import br.com.fatec.reveste.exception.ResourceNotFoundException;
import br.com.fatec.reveste.model.Usuario;
import br.com.fatec.reveste.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UsuarioService {

    private final UsuarioRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UsuarioService(UsuarioRepository repository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UsuarioResponseDTO cadastrar(UsuarioCadastroDTO dto) {
        String emailClean = dto.getEmail().toLowerCase().trim();
        if (repository.existsByEmailIgnoreCase(emailClean)) {
            throw new IllegalArgumentException("Este e-mail já está cadastrado no sistema.");
        }

        // Regra simples pra definir admin durante a apresentação sem precisar criar tela extra de permissão
        boolean isAdm = emailClean.contains("admin") || emailClean.endsWith("@reveste.com.br");
        Usuario u = new Usuario();
        u.setNome(dto.getNome());
        u.setEmail(emailClean);
        // O professor recomendou BCrypt porque gera salt aleatório em cada hash contra ataques de rainbow table
        u.setSenha(passwordEncoder.encode(dto.getSenha()));
        u.setDocumento(dto.getDocumento());
        u.setEndereco(dto.getEndereco());
        u.setTipo(dto.getTipo() != null ? dto.getTipo() : "pf");
        u.setPontoColeta(dto.getPontoColeta() != null && dto.getPontoColeta());
        u.setIsAdmin(isAdm);
        u.setPontos("pj".equalsIgnoreCase(dto.getTipo()) ? 100 : 50);
        u.setPecasDoadas(0);

        Usuario salvo = repository.save(u);
        String token = jwtService.gerarToken(salvo);
        return new UsuarioResponseDTO(salvo, token);
    }

    @Transactional
    public UsuarioResponseDTO autenticar(UsuarioLoginDTO dto) {
        String emailClean = dto.getEmail().toLowerCase().trim();
        Usuario u = repository.findByEmailIgnoreCase(emailClean)
                .orElseThrow(() -> new ResourceNotFoundException("E-mail não encontrado no banco de dados: " + emailClean));

        boolean senhaCorreta = false;
        String senhaArmazenada = u.getSenha();

        // Identifica se a senha no banco já está em BCrypt ($2a$, $2b$ ou $2y$)
        if (senhaArmazenada != null && (senhaArmazenada.startsWith("$2a$") || senhaArmazenada.startsWith("$2b$") || senhaArmazenada.startsWith("$2y$"))) {
            senhaCorreta = passwordEncoder.matches(dto.getSenha(), senhaArmazenada);
        } else if (senhaArmazenada != null) {
            // Se o usuário foi criado antes da aula de segurança (com senha plana),
            // valida e já converte pro BCrypt no banco na primeira vez que logar
            senhaCorreta = senhaArmazenada.equals(dto.getSenha());
            if (senhaCorreta) {
                u.setSenha(passwordEncoder.encode(dto.getSenha()));
                repository.save(u);
            }
        }

        if (!senhaCorreta) {
            throw new IllegalArgumentException("Senha incorreta. Por favor, tente novamente.");
        }

        String token = jwtService.gerarToken(u);
        return new UsuarioResponseDTO(u, token);
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO validarToken(String token) {
        if (!jwtService.validarToken(token)) {
            throw new IllegalArgumentException("Token JWT inválido ou expirado.");
        }
        String email = jwtService.extrairEmail(token);
        if (email == null) {
            throw new IllegalArgumentException("Token não contém identificação de usuário válida.");
        }
        Usuario u = repository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário do token não encontrado"));
        return new UsuarioResponseDTO(u, token);
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO buscarPorId(Long id) {
        Usuario u = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário", id));
        return new UsuarioResponseDTO(u);
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDTO buscarPorEmail(String email) {
        Usuario u = repository.findByEmailIgnoreCase(email.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado com e-mail: " + email));
        return new UsuarioResponseDTO(u);
    }

    @Transactional
    public UsuarioResponseDTO adicionarPontos(Long id, int pontos, int pecas) {
        Usuario u = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário", id));
        u.adicionarPontos(pontos, pecas);
        Usuario atualizado = repository.save(u);
        return new UsuarioResponseDTO(atualizado);
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponseDTO> listarTodos() {
        return repository.findAll()
                .stream()
                .map(UsuarioResponseDTO::new)
                .collect(Collectors.toList());
    }
}
