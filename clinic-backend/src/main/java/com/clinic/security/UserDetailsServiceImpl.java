package com.clinic.security;

import com.clinic.entity.User;
import com.clinic.enums.Role;
import com.clinic.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.List;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        return new UserDetailsImpl(user);
    }

    // ---- Static inner class ----
    public static class UserDetailsImpl implements UserDetails {

        private final Long userId;
        private final String email;
        private final String password;
        private final Role role;
        private final boolean active;

        public UserDetailsImpl(User user) {
            this.userId = user.getId();
            this.email = user.getEmail();
            this.password = user.getPassword();
            this.role = user.getRole();
            this.active = user.isActive();
        }

        @Override
        public Collection<? extends GrantedAuthority> getAuthorities() {
            return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
        }

        @Override
        public String getPassword() { return password; }

        @Override
        public String getUsername() { return email; }

        @Override
        public boolean isAccountNonExpired() { return true; }

        @Override
        public boolean isAccountNonLocked() { return active; }

        @Override
        public boolean isCredentialsNonExpired() { return true; }

        @Override
        public boolean isEnabled() { return active; }

        public Long getUserId() { return userId; }

        public Role getRole() { return role; }
    }
}
